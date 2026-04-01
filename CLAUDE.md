# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup       # First-time setup: install deps, generate Prisma client, run migrations
npm run dev         # Start dev server with Turbopack (http://localhost:3000)
npm run build       # Production build
npm test            # Run Vitest tests
npm run lint        # ESLint
npm run db:reset    # Reset SQLite database
```

Run a single test file:
```bash
npx vitest run src/lib/__tests__/file-system.test.ts
```

## Architecture

**UIGen** is a Next.js 15 app where users describe React components in natural language and Claude generates them with live preview.

### Request flow (chat → preview)

1. User submits message → `POST /api/chat` (`src/app/api/chat/route.ts`)
2. Route streams Claude's response using Vercel AI SDK `streamText()`; Claude can call two tools: `str_replace_editor` and `file_manager`
3. Tool calls are processed by `ChatProvider` (`src/lib/contexts/chat-context.tsx`) and update the **in-memory virtual file system** (`FileSystemProvider` in `src/lib/contexts/file-system-context.tsx`)
4. File changes trigger `PreviewFrame` (`src/components/preview/`) to rebuild and reload the sandboxed iframe
5. On completion, authenticated users' projects are saved to SQLite via Prisma

### Virtual file system (`src/lib/file-system.ts`)

An in-memory tree structure that simulates a real filesystem. Serializes to/from JSON for database persistence. The AI tools in `src/lib/tools/` operate on this, never on disk.

### Preview system (`src/lib/transform/jsx-transformer.ts`)

Transforms JSX → vanilla JS via Babel, generates an import map for module resolution, and injects Tailwind CSS. The output is an HTML document loaded in a sandboxed iframe.

### AI integration (`src/lib/provider.ts`)

Uses `@ai-sdk/anthropic` with Claude Haiku 4.5. Falls back to `MockLanguageModel` (returns a static component) when no `ANTHROPIC_API_KEY` is set. System prompt lives in `src/lib/prompts/generation.tsx`.

### Auth (`src/lib/auth.ts`, `src/middleware.ts`)

JWT tokens in HTTP-only cookies; passwords hashed with bcrypt. Server actions in `src/actions/` handle auth and project CRUD. Middleware protects `/[projectId]` routes. Anonymous mode works without login but doesn't persist.

### UI layout (`src/app/main-content.tsx`)

Three resizable panels (via `react-resizable-panels`):
- **Left (35%)**: Chat interface
- **Right (65%)**: Tabs — Preview (sandboxed iframe) or Code (FileTree + Monaco editor)

## Key tech

- **Next.js 15** App Router, React 19, TypeScript, Tailwind CSS v4
- **Vercel AI SDK** (`ai` package) for streaming + tool calling
- **Prisma** with SQLite — schema at `prisma/schema.prisma` (models: `User`, `Project`; `messages` and `data` fields are JSON strings)
- **shadcn/ui** (new-york style) + Radix UI primitives
- **Monaco Editor** for in-app code editing
- Path alias: `@/*` → `src/*`
