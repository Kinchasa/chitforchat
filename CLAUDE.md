# CLAUDE.md — ChitForChat Codebase Guide

This file provides guidance for AI assistants working on the ChitForChat codebase.

---

## Project Overview

**ChitForChat** is a collaborative AI prompt-building platform. Its tagline is "AI is Better, Together" / "Prompt Better, Together". Users join shared rooms to collaboratively craft and vote on AI prompts, share content clippings, and communicate via voice chat.

**Current state**: Frontend-only MVP/prototype (v0.1.0). No backend, no authentication, no real-time networking — all data is in-memory React state.

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15.2.4 (App Router) |
| UI Library | React 19 |
| Language | TypeScript 5 (strict mode) |
| Styling | Tailwind CSS 4 + CSS variables (OKLCH color system) |
| Component Primitives | shadcn/ui (New York style, copied into repo) + Radix UI |
| Icons | Lucide React |
| Forms | React Hook Form 7 + Zod |
| Theming | next-themes (light/dark, system default) |
| Package Manager | pnpm |
| Animation | tw-animate-css |
| Charts | Recharts |
| Fonts | Geist (body), Fredoka (branding), Manrope (supporting) |

---

## Repository Structure

```
chitforchat/
├── app/
│   ├── layout.tsx                      # Root layout — fonts, metadata, ThemeProvider
│   ├── page.tsx                        # Root page — ChitForChatApp component (entry point)
│   ├── loading.tsx                     # Loading skeleton
│   └── globals.css                     # Global styles, OKLCH design tokens
├── components/
│   ├── ui/                             # shadcn/ui components (DO NOT edit manually)
│   ├── collaborative-prompt-builder.tsx # Main chat + collaborative prompt UI
│   ├── clipping-board.tsx              # Content clipping board
│   ├── canvas-formatter.tsx            # Canvas-based content layout tool
│   ├── voice-chat-panel.tsx            # Voice chat sidebar UI
│   ├── new-room-modal.tsx              # Create new room dialog
│   ├── public-chats-discovery.tsx      # Browse/search public rooms
│   ├── user-profile.tsx                # User account/preferences modal
│   └── theme-provider.tsx              # next-themes wrapper
├── hooks/
│   ├── use-toast.ts                    # Toast notification hook
│   └── use-mobile.ts                   # Mobile viewport detection
├── lib/
│   └── utils.ts                        # cn() — Tailwind class merging utility
├── public/                             # Static assets (logo, avatars, favicon)
├── styles/
│   └── globals.css                     # Mirror of app/globals.css
├── components.json                     # shadcn/ui CLI configuration
├── next.config.mjs                     # Next.js config
├── tsconfig.json                       # TypeScript config
└── package.json                        # Scripts and dependencies
```

---

## Component Architecture

```
ChitForChatApp (app/page.tsx)
├── Header (inline)
│   ├── Logo + Room Title (inline editable)
│   └── Action Buttons (Public Chats, New Room, User Profile, Theme Toggle)
├── Tabs (Chat | Board)
├── Main Content Area
│   ├── CollaborativePromptBuilder   ← Chat tab
│   └── ClippingBoard                ← Board tab
│       └── CanvasFormatter          ← Canvas sub-view
├── VoiceChatPanel (collapsible sidebar)
└── Modals (independent open/close state)
    ├── PublicChatsDiscovery
    ├── NewRoomModal
    └── UserProfile
```

All state is managed locally with `useState`. There is no global store (no Redux, Zustand, or Context API).

---

## Key Data Interfaces

These interfaces live inside their respective component files (no shared `types/` directory yet):

```typescript
// collaborative-prompt-builder.tsx
interface ChatMessage {
  id: string
  author: { name: string; avatar: string; color: string }
  content: string
  timestamp: Date
  isPromptContribution: boolean
  readyToSend: boolean
}

interface PromptSegment {
  id: string
  content: string
  author: { name: string; avatar: string; color: string }
  order: number
  yupVotes: string[]
  nopeVotes: string[]
}

// voice-chat-panel.tsx
interface Participant {
  id: string
  name: string
  avatar: string
  speaking: boolean
  muted: boolean
  deafened: boolean
  connected: boolean
  connectionQuality: "excellent" | "good" | "poor"
  volume: number
}

// clipping-board.tsx
interface Clipping {
  id: string
  title: string
  content: string
  note: string
  tags: string[]
  author: { name: string; avatar: string }
  createdAt: Date
  source: string
  color: string
  position: { x: number; y: number }
}

// canvas-formatter.tsx
interface CanvasElement {
  id: string
  type: "clipping" | "text" | "image"
  content: string
  position: { x: number; y: number }
  size: { width: number; height: number }
  rotation: number
  opacity: number
  zIndex: number
  fontSize?: number
  fontFamily?: string
  color?: string
  backgroundColor?: string
  borderRadius?: number
}

// public-chats-discovery.tsx
interface PublicChat {
  id: string
  title: string
  description: string
  category: string
  participants: number
  maxParticipants: number
  isActive: boolean
  host: { name: string; avatar: string; verified: boolean }
  permissions: {
    type: "public" | "invite-only" | "request-to-join"
    canViewHistory: boolean
    canInviteOthers: boolean
    moderationLevel: "open" | "moderated" | "strict"
  }
  tags: string[]
  rating: number
  language: string
  isBookmarked: boolean
}
```

---

## Styling Conventions

### Tailwind CSS 4 + OKLCH Color System

Design tokens are defined in `app/globals.css` as CSS variables and automatically switch between light/dark mode:

| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| `--primary` | OKLCH orange | Brighter orange | Main action color |
| `--secondary` | OKLCH teal | Brighter teal | Accent color |
| `--background` | Off-white | Dark gray | Page background |
| `--foreground` | Near-black | Off-white | Default text |

Always use Tailwind utility classes over inline styles. Use `cn()` from `lib/utils.ts` to merge conditional classes:

```typescript
import { cn } from "@/lib/utils"

<div className={cn("base-class", condition && "conditional-class", className)} />
```

### Component Variants

Use **Class Variance Authority (CVA)** for components that have multiple style variants:

```typescript
import { cva } from "class-variance-authority"

const buttonVariants = cva("base-styles", {
  variants: {
    variant: { default: "...", outline: "..." },
    size: { sm: "...", md: "...", lg: "..." }
  }
})
```

---

## shadcn/ui Components

Components live in `components/ui/`. They are **copied into the repo** (not an npm package), so they can be customized freely.

- **Do not bulk-edit** shadcn/ui files unless deliberately customizing a primitive.
- Add new shadcn/ui components via the CLI: `pnpm dlx shadcn@latest add <component>`
- shadcn config is in `components.json` (style: New York, base color: Neutral).

---

## Development Commands

```bash
pnpm dev        # Start development server at http://localhost:3000
pnpm build      # Production build
pnpm start      # Serve production build
pnpm lint       # Run ESLint
```

> **Note**: `next.config.mjs` currently suppresses both TypeScript and ESLint errors during builds (`ignoreBuildErrors: true`, `ignoreDuringBuilds: true`). Fix errors — don't rely on these suppressions.

---

## Coding Conventions

### File Conventions
- All custom component files use `.tsx` extension.
- Every component file begins with `"use client"` (all components are client-side).
- Path alias `@/` maps to the project root — always use it for imports.

### Component Conventions
- Components are defined as named `function` declarations (not arrow functions at the file level).
- Props interfaces are defined inline at the top of the file.
- State is collocated with the component that owns it.
- No shared global state — use prop drilling or lift state as needed.

### Naming Conventions
- **Components**: PascalCase (`CollaborativePromptBuilder`)
- **Files**: kebab-case (`collaborative-prompt-builder.tsx`)
- **Hooks**: camelCase prefixed with `use` (`useMobile`)
- **Interfaces**: PascalCase (`ChatMessage`, `PromptSegment`)
- **Event handlers**: `handle` prefix (`handleTabChange`, `handleSendMessage`)
- **State setters**: `set` prefix (standard React convention)

### Import Order
1. React and Next.js imports
2. Third-party library imports
3. Internal component imports (`@/components/...`)
4. Internal hook/util imports (`@/hooks/...`, `@/lib/...`)

---

## What Does NOT Exist Yet

These are explicitly missing — do not assume they exist:

- **No backend / API routes** — `app/api/` directory is empty
- **No database** — no ORM, no schema, no migrations
- **No authentication** — no sessions, tokens, or user accounts
- **No real-time layer** — no WebSocket, WebRTC, Socket.io, or Pusher
- **No tests** — no Jest, Vitest, or testing libraries
- **No environment variables** — no `.env.example`
- **No error boundaries**
- **No data persistence** — all data resets on page refresh

When implementing new features that require any of the above, add them explicitly and document them here.

---

## Adding Backend Functionality

When adding a backend, follow Next.js App Router conventions:

```
app/
└── api/
    └── [resource]/
        └── route.ts     # export async function GET/POST/PUT/DELETE
```

Recommended stack additions for production:
- **Database**: PostgreSQL via Prisma ORM
- **Auth**: NextAuth.js v5
- **Real-time**: Pusher or Socket.io (voice: WebRTC via a STUN/TURN server)
- **Environment**: `.env.local` for secrets, `NEXT_PUBLIC_` prefix for client-exposed vars

---

## Theming

Theming is handled by `next-themes` via `ThemeProvider` in `app/layout.tsx`.

- Theme attribute applied to `<html>` element
- System preference detection is enabled
- Default theme: `light`
- Toggle available in the header
- Dark mode overrides are in `app/globals.css` under `.dark { ... }`

---

## Branding

| Element | Value |
|---------|-------|
| App name | ChitForChat |
| Tagline | "AI is Better, Together" |
| Primary color | Orange (`#ff6f20`) |
| Secondary color | Teal (`#1abc9c`) |
| Brand font | Fredoka |
| Body font | Geist |
| Logo | `public/chitforchat-logo.png` |
| Favicon | `public/favicon.ico` |

---

## Git Workflow

- The main stable branch is `master`.
- Feature development branches follow the pattern `claude/<description>-<session-id>`.
- Commit messages should be clear and imperative (e.g., "Add voice chat volume control").
- Push with: `git push -u origin <branch-name>`

---

## Known Limitations / Tech Debt

1. Large component files (1000+ lines) — consider breaking into sub-components.
2. No shared `types/` directory — interfaces duplicated across files.
3. Build errors suppressed in `next.config.mjs` — these should be fixed, not hidden.
4. `images: { unoptimized: true }` — disable only for environments without Next.js image optimization.
5. No error handling on any user interaction.
6. Drag-and-drop UI hints (`GripVertical` icons) exist but functionality is not fully implemented.
7. Voice chat is UI-only — no real audio implementation.
