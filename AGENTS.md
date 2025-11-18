# AGENTS.md

## Core Principles: YAGNI + KISS for MVP

**YAGNI (You Aren't Gonna Need It):**
- Only implement M1 features (baseline CLI): introspect, generate, validate, execute
- Skip embeddings/semantic search (that's M2)
- Skip repair cycles, interactive editor, config files for now
- No plugin architecture, multi-endpoint routing, or domain presets yet

**KISS (Keep It Simple, Stupid):**
- Single file or minimal module structure
- One LLM call per request (no retry loops)
- Hardcoded endpoint via env var `GRAPHQL_ENDPOINT`
- No database—cache schema in `.gql-ai/schema.json` only
- Output: JSON or pretty-printed table, no exotic formats
