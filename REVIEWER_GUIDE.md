# Reviewer’s Guide

If you have 5 minutes:
1. Skim `ARCHITECTURE.md` for structure.
2. Open `src/events/*` to see guard patterns (permissions, cooldowns).
3. Check a couple commands in `src/commands/*` for style and error handling.

If you have 15 minutes:
- Follow event flow from an incoming message → guards → command execute → (optional) audit log.
- Review `puffyDiscordBot/utils` for schedulers, link detection regex, and file-safe logging.

Notes:
- Entry point is **intentionally guarded** to prevent execution in public.
- Channel/role IDs are placeholders for context only.
- Collaboration credit: H2GGdev (owner/licensor) + Tariq Pjetrovic (contributor).
