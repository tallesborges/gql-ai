# AGENTS.md

## Build & Run Commands

- `bun install` - Install dependencies
- `bun run index.ts` - Run CLI directly
- `bun run index.ts <command>` - Run specific command
- No tests implemented yet (Phase 6 planned)

## Architecture & Code Structure

**Single-file entry point:** `index.ts` - CLI setup with Commander.js

**Dependencies:** Commander.js, Vercel AI SDK, OpenAI

**No database/storage:** Config and schema cached in `.gql-ai/` directory

## Code Style & Conventions

- **Language:** TypeScript (ESNext target, strict mode enabled)
- **Module system:** ESM with `.js` extensions in imports
- **Imports:** Use relative paths with `.js` extensions; sort into groups (node, local)
- **Naming:** camelCase for functions/variables, PascalCase for types/interfaces
- **Types:** Strict TS (`noUncheckedIndexedAccess: true`, `strict: true`)
- **Error handling:** Return typed Results or throw descriptive errors
- **Comments:** Document AI prompts and schema-related decisions
- **CLI:** Use Commander.js patterns (Commands, Actions, Options)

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

## Commands Implemented

### Phase 1 - Schema Management
- `config add <name> <url>` - Add GraphQL endpoint configuration
- `config remove <name>` - Remove endpoint configuration
- `config set-default <name>` - Set default endpoint
- `config list` - List all configured endpoints
- `config show` - Show full config file contents
- `config path` - Show config file path
- `schema fetch [endpoint] [name]` - Fetch and cache schema from endpoint
- `schema show [name]` - Display cached schema
- `schema refresh [endpoint] [name]` - Refresh cached schema
- `schema path [name]` - Show cache path for schema

### Phase 2 - LLM Planning & Query Generation
- `plan <text>` - Generate GraphQL query plan from natural language
  - Options: `-s, --schema <name>` (default: "default")
  - Options: `-m, --model <model>` (default: "gpt-4.1-nano")
  - Options: `--show-plan` (display plan JSON before query)
  - Uses Vercel AI SDK with generateText (no schema dependencies - works with any model)
  - Outputs: structured plan, generated GraphQL query, validation results, reasoning

### Phase 3 - Execution Flow
- `run <text>` - Generate plan, build query, validate, and execute against endpoint
  - Options: `-s, --schema <name>` (default: "default")
  - Options: `-m, --model <model>` (default: "gpt-4.1-nano")
  - Options: `-e, --endpoint <name>` (endpoint name or URL, default: default endpoint)
  - Options: `--show-plan` (display plan before query)
  - Options: `--show-query` (display query before execution)
  - Flow: text → plan → query → validate → execute → print result
  - Uses configured endpoint with authentication (token/API key/headers)
