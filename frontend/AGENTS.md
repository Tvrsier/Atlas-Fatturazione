# Frontend Instructions

These instructions extend the root `AGENTS.md` for the React/Vite frontend.

## Responsibilities

The frontend must provide a clear, accessible, resilient interface for invoicing workflows while treating the backend as the authority for permissions, business rules, and financial results.

## Implementation rules

- Follow the repository's existing React, TypeScript, Vite, routing, state-management, styling, and testing conventions.
- Keep TypeScript strict. Do not use `any` to bypass a design problem.
- Prefer small, focused components and hooks.
- Do not duplicate backend business logic unless it is explicitly a presentation-only preview.
- Treat server responses as untrusted at runtime where existing validation mechanisms are available.
- Centralize API access through the established client layer.
- Keep endpoint paths, payloads, and response types synchronized with the backend contract.
- Avoid direct network calls scattered across page components.
- Preserve existing UI patterns and design language.
- Do not introduce a new component library or global state solution without explicit justification.

## User experience

Every asynchronous user flow should deliberately handle:

- initial state;
- loading state;
- empty state;
- success state;
- recoverable error;
- authorization/session failure;
- disabled or duplicate submission;
- user feedback after completion.

For invoice actions:

- make PDF and XML actions clearly distinguishable;
- prevent accidental repeated requests where appropriate;
- preserve the current page state during downloads;
- show controlled errors when the file is unavailable or generation fails;
- use backend-provided filenames when available;
- do not expose internal identifiers unnecessarily;
- ensure controls are keyboard accessible and have accessible labels.

## Financial display

- Never recompute authoritative totals differently from the backend.
- Use the established formatting utilities for currency, VAT, dates, and locale.
- Avoid binary floating-point calculations for any client-side preview that can affect a submitted value.
- Make rounding and display-only approximations explicit.

## Type and contract discipline

- Update request/response types whenever the backend contract changes.
- Prefer generated or shared schemas when the project supports them.
- Do not silently make required server fields optional to suppress errors.
- Model error responses when the UI depends on them.
- Remove obsolete mocks and fixtures after contract changes.

## Validation commands

Discover and use the repository's actual commands. Prefer, when configured:

- dependency installation with the repository's selected package manager;
- lint;
- TypeScript type checking;
- unit/component tests;
- production build;
- targeted end-to-end tests for critical invoice flows.

A production build is required validation for changes affecting routing, environment variables, bundling, downloads, or deployment behavior.



## TypeScript typing

Use strict TypeScript as a design tool, not merely as a compilation step.

- Keep all strict compiler options enabled unless the Project Manager explicitly
  approves a documented exception.
- Do not use `any`.
- Use `unknown` only at genuine external boundaries and narrow it before use.
- Do not use type assertions to bypass missing validation or an incorrect model.
- Prefer discriminated unions, generics, enums or literal unions, branded types,
  and exhaustive checks where they improve correctness.
- Type component props, hook results, API contracts, callbacks, state, and
  non-trivial derived values.
- Do not redundantly annotate direct assignments when TypeScript already infers
  the exact safe type.
- Avoid optional properties merely to make invalid data compile.
- Distinguish absent, nullable, loading, successful, and failed states explicitly.
- Validate external runtime data when static types alone cannot guarantee its
  shape.
- Use `never`-based exhaustive checks for important unions and state machines.
- Do not suppress errors with `@ts-ignore`.
- Use `@ts-expect-error` only for a verified and documented compiler limitation
  or an intentional negative type test.