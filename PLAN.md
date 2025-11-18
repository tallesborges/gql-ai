# High-Level Implementation Plan

## Phase 0 – Project Skeleton
- Pick language (TS or Rust) and CLI framework.
- Define minimal config format (endpoint, headers, AI provider).
- Setup basic command: `gql-ai --version`, `gql-ai help`.

⸻

## Phase 1 – Schema Introspection & Caching
- Implement schema fetch using GraphQL introspection.
- Cache schema (JSON + SDL) in a local file per profile.
- Add schema show / schema refresh commands.

⸻

## Phase 2 – LLM Planning & Query Generation (MVP) ✅
- Implement a plan function using an AI model (structured JSON output). ✅
- Convert plan → GraphQL query + variables. ✅
- Validate query against schema and display errors. ✅
- CLI command: `gql-ai plan "user text"` → print plan + query. ✅
- Implementation: Uses Vercel AI SDK with OpenAI (gpt-4.1 default, configurable)
- Generates structured plans with operation type, fields, variables, and reasoning
- Query validation checks operation existence in schema

⸻

## Phase 3 – Execution Flow ✅
- Add command/flag to run the generated query: ✅
  ```
  gql-ai run "user text"
  ```
- Flow: text → plan → query → validate → execute → print result. ✅
- Basic output formats: pretty JSON, simple table for lists. ✅

⸻

## Phase 4 – Semantic Search over Schema
- Build small embedding index for schema elements.
- Implement retrieval step: user text → top-K relevant schema snippets.
- Feed only retrieved snippets into the AI plan call.
- Measure quality vs full-schema context.

⸻

## Phase 5 – DX & Extensibility
- Profiles (multiple endpoints) and environment-based config.
- Flags/options:
  - `--show-plan`
  - `--show-query-only`
  - `--no-run`
- Pluggable AI backends (env vars to choose model/provider).
- Better error messages, logging, and debug mode.

⸻

## Phase 6 – Polishing & Packaging
- Add tests for:
  - schema loading
  - query building
  - a few "golden" user → query examples
- Package as npm binary or standalone release (if Rust).
- Basic README + examples for typical workflows.
