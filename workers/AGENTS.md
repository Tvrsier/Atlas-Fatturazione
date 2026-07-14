# Workers Instructions

These instructions extend the root `AGENTS.md` for asynchronous workers and background processing.

## Responsibilities

Workers handle asynchronous, retryable, and potentially duplicated work. Design every handler for operational safety.

## Processing rules

- Assume messages can be delivered more than once, out of order, or after a delay.
- Make handlers idempotent or enforce deduplication explicitly.
- Validate message schema and version before processing.
- Keep message contracts backward compatible where practical.
- Define retryable versus permanent failures.
- Never retry malformed or permanently invalid work indefinitely.
- Preserve correlation IDs, tenant context, invoice identifiers, and trace information.
- Use structured logs without secrets or unnecessary personal data.
- Emit enough information to diagnose failures without opening the database manually.
- Do not acknowledge a message before the durable work it represents is safely completed.
- Protect external systems from retry storms with backoff and bounded retries.
- Use dead-letter handling where the infrastructure supports it.

## Data consistency

- Re-check current persisted state before applying delayed work.
- Avoid overwriting newer state with stale message data.
- Use transactions and optimistic/concurrency controls according to repository conventions.
- For document generation or SDI-related processing, maintain a clear state machine and audit trail.
- Ensure retries cannot create duplicate documents, records, notifications, or submissions.
- Treat storage writes and database updates as a distributed consistency problem; document the chosen order and recovery behavior.

## Shared code

Use `shared-python` for genuine shared schemas, domain primitives, and deterministic utilities. Keep worker orchestration, queue adapters, and deployment-specific code inside `workers`.

## Validation

Add tests for:

- successful processing;
- duplicate delivery;
- retryable failure;
- permanent failure;
- stale messages;
- partial external failure;
- concurrency where relevant;
- backward-compatible message versions.

Use the repository's configured test, lint, type-check, and packaging commands.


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