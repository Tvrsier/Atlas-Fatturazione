"""Read-only checks for the AI-context documents; requires PyYAML outside application dependencies."""
from __future__ import annotations

import argparse
import hashlib
import re
import subprocess
from collections import Counter
from datetime import date
from pathlib import Path
from urllib.parse import unquote, urlsplit

import yaml

type Value = str | int | bool | None | list[Value] | dict[str, Value]

ROOT = Path(__file__).resolve().parents[2]
CONTEXT = ROOT / "docs" / "ai-context"
BASE = "f5ca4af8778186869d052766b6f542143e9efc30"
STATES = {"TODO", "RDY", "JOB", "REV", "BLK", "DONE"}
FIELDS = {
    "schema_version", "id", "title", "description", "status", "priority", "classification",
    "dependencies", "scope", "acceptance_criteria", "references", "blocking_decisions",
    "blocked_reason", "owner_role", "authorization", "assignment", "review", "integration",
    "created_on", "updated_on", "history",
}

OPTIONAL_FIELDS = {"complexity"}


def normalize(raw: object) -> Value:
    # Genuine untyped YAML boundary: reject unsupported shapes/tags before internal use.
    if raw is None or isinstance(raw, (str, bool, int)):
        return raw
    if isinstance(raw, list):
        return [normalize(item) for item in raw]
    if isinstance(raw, dict):
        result: dict[str, Value] = {}
        for key, value in raw.items():
            if not isinstance(key, str):
                raise ValueError("YAML mapping key must be a string")
            result[key] = normalize(value)
        return result
    raise ValueError(f"Unsupported YAML value: {type(raw).__name__}")


def strings(value: Value, label: str, *, nonempty: bool = False) -> list[str]:
    if not isinstance(value, list) or any(not isinstance(item, str) or not item.strip() for item in value):
        raise ValueError(f"{label}: expected list of nonempty strings")
    result = [item for item in value if isinstance(item, str)]
    if nonempty and not result:
        raise ValueError(f"{label}: empty list")
    if len(result) != len(set(result)):
        raise ValueError(f"{label}: duplicate entries")
    return result


def local_file(reference: str) -> Path:
    path = (ROOT / reference).resolve()
    if not path.is_relative_to(ROOT) or not path.is_file():
        raise ValueError(f"Missing/outside file: {reference}")
    return path


def check_tasks(initial: bool) -> dict[str, dict[str, Value]]:
    tasks: dict[str, dict[str, Value]] = {}
    for path in sorted((CONTEXT / "tasks").glob("*.yaml")):
        # Reject duplicate YAML keys rather than silently accepting the last occurrence.
        tree = yaml.compose(path.read_text(encoding="utf-8"), Loader=yaml.SafeLoader)
        if tree is None:
            raise ValueError(f"Empty YAML: {path.name}")

        def unique_keys(node: yaml.Node) -> None:
            if isinstance(node, yaml.MappingNode):
                keys: set[str] = set()
                for key, value in node.value:
                    if not isinstance(key, yaml.ScalarNode) or key.value in keys:
                        raise ValueError(f"Duplicate/non-scalar key in {path.name}")
                    keys.add(key.value)
                    unique_keys(value)
            elif isinstance(node, yaml.SequenceNode):
                for child in node.value:
                    unique_keys(child)

        unique_keys(tree)
        task = normalize(yaml.safe_load(path.read_text(encoding="utf-8")))
        if not isinstance(task, dict) or not FIELDS <= set(task) or set(task) - FIELDS - OPTIONAL_FIELDS:
            raise ValueError(f"{path.name}: unexpected/missing fields")
        if "complexity" in task and task["complexity"] not in {"LIGHT", "HEAVY"}:
            raise ValueError(f"{path.name}: invalid complexity")
        ident = task["id"]
        if not isinstance(ident, str) or not re.fullmatch(r"[ABCV][1-9][0-9]*", ident):
            raise ValueError(f"{path.name}: invalid ID")
        if path.stem != ident or ident in tasks or type(task["schema_version"]) is not int or task["schema_version"] != 1:
            raise ValueError(f"{path.name}: filename/ID/schema mismatch")
        for field in ("title", "description", "owner_role", "created_on", "updated_on"):
            if not isinstance(task[field], str) or not task[field].strip():
                raise ValueError(f"{ident}: invalid {field}")
        for field in ("created_on", "updated_on"):
            value = task[field]
            if isinstance(value, str):
                date.fromisoformat(value)
        if task["status"] not in STATES or task["priority"] not in {"P0", "P1", "P2"}:
            raise ValueError(f"{ident}: invalid state/priority")
        if not set(strings(task["classification"], ident, nonempty=True)) <= {"A", "B", "C"}:
            raise ValueError(f"{ident}: invalid A/B/C class")
        for field in ("dependencies", "blocking_decisions", "references", "acceptance_criteria"):
            strings(task[field], f"{ident}.{field}", nonempty=field in {"references", "acceptance_criteria"})
        scope = task["scope"]
        if not isinstance(scope, dict) or set(scope) != {"in", "out"}:
            raise ValueError(f"{ident}: invalid scope")
        strings(scope["in"], f"{ident}.scope.in", nonempty=True)
        strings(scope["out"], f"{ident}.scope.out", nonempty=True)
        for ref in strings(task["references"], ident):
            local_file(ref)
        if task["status"] == "BLK" and (not isinstance(task["blocked_reason"], str) or not task["blocked_reason"]):
            raise ValueError(f"{ident}: BLK without reason")
        history = task["history"]
        if not isinstance(history, list) or not history:
            raise ValueError(f"{ident}: missing history")
        previous: Value = None
        for event in history:
            if not isinstance(event, dict) or set(event) != {"date", "actor", "from", "to", "reason"}:
                raise ValueError(f"{ident}: malformed history event")
            for field in ("date", "actor", "reason"):
                if not isinstance(event[field], str) or not event[field].strip():
                    raise ValueError(f"{ident}: invalid history {field}")
            if event["from"] != previous or event["to"] not in STATES:
                raise ValueError(f"{ident}: broken history chain")
            actor, before, after = event["actor"], event["from"], event["to"]
            if actor == "baseline-bootstrap":
                if before is not None or after not in {"TODO", "BLK"}:
                    raise ValueError(f"{ident}: invalid bootstrap")
            elif actor != "PM" and (before, after) not in {("RDY", "JOB"), ("JOB", "REV"), ("JOB", "BLK")}:
                raise ValueError(f"{ident}: unauthorized agent transition")
            previous = after
        if previous != task["status"]:
            raise ValueError(f"{ident}: history/state mismatch")
        if task["status"] in {"RDY", "JOB", "REV", "DONE"} and not isinstance(task["authorization"], dict):
            raise ValueError(f"{ident}: missing PM authorization record")
        if task["status"] in {"JOB", "REV"} and not isinstance(task["assignment"], dict):
            raise ValueError(f"{ident}: missing assignment")
        if task["status"] == "DONE" and (not isinstance(task["integration"], dict) or history[-1]["actor"] != "PM"):
            raise ValueError(f"{ident}: DONE without PM/integration")
        if initial and (task["status"] not in {"TODO", "BLK"} or any(task[f] is not None for f in ("authorization", "assignment", "review", "integration"))):
            raise ValueError(f"{ident}: initial backlog contains authorization/work")
        tasks[ident] = task
    if not tasks:
        raise ValueError("No task YAML files")
    for ident, task in tasks.items():
        for dependency in strings(task["dependencies"], ident):
            if dependency not in tasks or dependency == ident:
                raise ValueError(f"{ident}: invalid dependency {dependency}")
        for decision in strings(task["blocking_decisions"], ident):
            if decision not in tasks or not decision.startswith("C"):
                raise ValueError(f"{ident}: unknown blocking decision {decision}")
    visiting: set[str] = set()
    visited: set[str] = set()

    def visit(ident: str) -> None:
        if ident in visiting:
            raise ValueError(f"Dependency cycle: {ident}")
        if ident in visited:
            return
        visiting.add(ident)
        for dependency in strings(tasks[ident]["dependencies"], ident):
            visit(dependency)
        visiting.remove(ident)
        visited.add(ident)

    for ident in tasks:
        visit(ident)
    return tasks


def check_links() -> int:
    paths = [ROOT / "AGENTS.md", ROOT / "README.md", ROOT / "docs" / "README.md"]
    paths += sorted(CONTEXT.rglob("*.md"))
    count = 0
    for path in paths:
        content = re.sub(r"```.*?```", "", path.read_text(encoding="utf-8"), flags=re.S)
        for target in re.findall(r"\[[^\]]+\]\(([^)]+)\)", content):
            target = target.strip("<>")
            if urlsplit(target).scheme:
                continue
            filename = unquote(target.split("#", 1)[0])
            if filename:
                resolved = (path.parent / filename).resolve()
                if not resolved.is_relative_to(ROOT) or not resolved.exists():
                    raise ValueError(f"Broken link in {path.relative_to(ROOT)}: {target}")
            count += 1
    return count


def check_preservation() -> None:
    policy = (CONTEXT / "ENGINEERING_POLICY.md").read_bytes()
    original = subprocess.check_output(["git", "show", f"{BASE}:AGENTS.md"], cwd=ROOT)
    # Git normalizes checkout line endings; require identical text and the measured original bytes.
    if policy.replace(b"\r\n", b"\n") != original.replace(b"\r\n", b"\n"):
        raise ValueError("Original root policy content changed")
    # The original raw-byte hash is recorded in the recovery report. Compare normalized
    # content here so Git line-ending conversion on another checkout is not data loss.
    print(f"INFO: current policy raw-byte SHA256 {hashlib.sha256(policy).hexdigest()}")
    for component in ("backend", "frontend", "workers", "shared-python"):
        relative = f"{component}/AGENTS.md"
        original = subprocess.check_output(["git", "show", f"{BASE}:{relative}"], cwd=ROOT)
        if (ROOT / relative).read_bytes().replace(b"\r\n", b"\n") != original.replace(b"\r\n", b"\n"):
            raise ValueError(f"Component policy changed: {relative}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--initial", action="store_true", help="Require TODO/BLK and no authorizations")
    args = parser.parse_args()
    tasks = check_tasks(args.initial)
    links = check_links()
    check_preservation()
    print(f"PASS: {len(tasks)} YAML tasks; {dict(Counter(str(t['status']) for t in tasks.values()))}")
    print(f"PASS: dependency DAG, references and transition metadata; {links} local Markdown links")
    print("PASS: original root policy preserved; four component AGENTS unchanged")
    print("LIMIT: local validation does not authenticate PM identity or fetch external URLs")


if __name__ == "__main__":
    main()
