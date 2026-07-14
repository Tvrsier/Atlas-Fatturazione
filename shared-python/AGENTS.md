# Shared Python Package Instructions

These instructions extend the root `AGENTS.md` for `shared-python`.

## Purpose

`shared-python` contains stable Python code genuinely shared by multiple Atlas Fatturazione components.

It is not a generic utilities directory and must not become tightly coupled to one service's infrastructure.

## Placement guidance

By default, place code in `shared-python` when at least one condition is true:

- it has two or more real consumers;
- it defines an authoritative cross-component contract;
- it is a domain primitive that must behave identically across components;
- it is deterministic document, validation, or financial logic whose duplication would create material risk.

The following normally belong in the service that owns them rather than in `shared-python`:

- FastAPI routes and framework-specific dependencies;
- database sessions and service-specific repository implementations;
- queue consumers;
- service-specific configuration;
- deployment adapters;
- helpers currently used by only one repository.

This is architectural guidance, not an absolute ban. Add any of these elements when the requested design genuinely requires them or when the Project Manager explicitly approves the exception. Before doing so:

1. explain why the shared package is the correct ownership boundary;
2. identify coupling, dependency, versioning, and deployment consequences;
3. keep framework-specific code isolated from reusable domain code where practical;
4. update all affected consumers and tests;
5. record the decision when it is architecturally significant.

## Design rules

- Keep the public API small and intentional.
- Separate domain code from integrations.
- Avoid importing application packages from backend or workers.
- Avoid circular dependencies.
- Use semantic versioning or the workspace's established versioning policy.
- Treat breaking changes as coordinated multi-repository changes.
- Provide type hints for public APIs.
- Use `Decimal` and explicit rounding for financial primitives.
- Keep deterministic functions free from hidden I/O and environment dependencies.
- Define serialization formats explicitly.
- Maintain compatibility across the supported Python versions of all consumers.

## Contract changes

When changing a shared model or function:

1. Identify every consumer.
2. Decide whether the change is backward compatible.
3. Update tests in this package.
4. Update all affected consumers in the same delivery plan.
5. Document upgrade and deployment order.
6. Do not remove compatibility shims until all consumers have migrated.

## Packaging and validation

- Follow the existing `pyproject.toml` and `uv` setup.
- Keep dependencies minimal.
- Avoid adding heavy framework dependencies.
- Test the built package, not only editable imports, when packaging behavior changes.
- Run the configured tests, lint, formatting, type checks, and package build.


## Python typing

Maintain strict and meaningful Python typing across the backend.

- Type all function and method parameters and return values.
- Type class attributes whose type is not immediately and safely inferred.
- Type non-trivial local variables when inference would be ambiguous or overly
  broad.
- Use built-in generic syntax such as `list[str]`, `dict[str, ValueType]`, and
  `tuple[...]` according to the supported Python version.
- Avoid unparameterized collections such as `list`, `dict`, `set`, or `tuple`.
- Avoid `Any` unless it is required at a genuine untyped boundary.
- Do not propagate `Any` from an external library into the application.
  Convert it into typed application models at the boundary.
- Prefer Pydantic models, dataclasses, `TypedDict`, enums, protocols, generics,
  and domain value objects over dictionaries with undocumented shapes.
- Use `Protocol` for structural interfaces where appropriate rather than
  coupling application code to concrete implementations.
- Use explicit return types even when they appear obvious.
- Represent optional values with `T | None` and handle the `None` case
  deliberately.
- Do not use `cast`, `# type: ignore`, or equivalent suppressions unless the
  underlying behavior has been verified and the suppression is narrowly scoped
  and documented.
- Keep ORM, Pydantic, service, repository, and API types distinct where their
  responsibilities differ.


  ## Untyped third-party libraries

When a third-party library provides incomplete or missing type information:

1. Prefer an established and maintained typing package or generated stubs when
   the additional dependency is justified.
2. Keep the untyped interaction confined to a small infrastructure boundary.
3. Expose a fully typed internal interface to the rest of the application.
4. Never allow `Any` from the library to spread through services or domain code.
5. Do not add a large typing dependency automatically when only a very small
   typed adapter is needed; evaluate maintenance cost and request Project
   Manager approval when the dependency is material.