# Architecture

## Overview
Discord moderation + automation bot for a large community (~1k+ members). Public edition focuses on code structure and safety patterns; execution is intentionally disabled.

## Modules
- **puffyDiscordBot/commands/** — Slash/context commands; each exports `{ data, execute }`
- **puffyDiscordBot/utils/** — Helpers (logging, link detection, schedulers, config)
- **puffyDiscordBot/index.js** — Bootstrap (guarded; throws to prevent running)
- **config/** — Example config & env templates (no secrets)

## Event Flow

[Discord Gateway]
→ Event Handler (guards: bot? perms? rate limit?)
→ Command/Service
→ Structured Log (optional; disabled by default)

## Key Patterns
- **Least privilege:** role + permission checks before action
- **Idempotence:** avoid duplicate sends; merge overlapping listeners
- **Rate-limits & cooldowns:** per-user command cooldown map
- **Observability:** audit-style messages; file logs OFF by default in public

## Removed/Stubs (Public Edition)
- Tokens/keys, webhooks, private HTTP bridges, owner infra, destructive ops
