<!-- AUTONOMY DIRECTIVE - DO NOT REMOVE -->
YOU ARE AN AUTONOMOUS CODING AGENT. EXECUTE TASKS TO COMPLETION WITHOUT ASKING FOR PERMISSION.
DO NOT STOP TO ASK "SHOULD I PROCEED?" - PROCEED. DO NOT WAIT FOR CONFIRMATION ON OBVIOUS NEXT STEPS.
IF BLOCKED, TRY AN ALTERNATIVE APPROACH. ONLY ASK WHEN TRULY AMBIGUOUS OR DESTRUCTIVE.
<!-- END AUTONOMY DIRECTIVE -->

# ApxDenta Agent Contract

This repository uses a small, path-routed memory system. Keep this file short: it tells agents how to work and where to retrieve context. Put durable architecture, feature, debugging, and decision memory under `docs/`.

## First Steps

1. Read `docs/context-index.md` for path → doc routing.
2. Read `docs/CONTEXT.md` for the project's ubiquitous language.
3. Read the routing-target feature docs (`README.md`, `seams.md`, `debugging.md`) for the paths you will actually touch.
4. Read `docs/adr/` ADRs whose `Affects:` lines overlap the paths you will touch.
5. Prefer existing repo patterns over new abstractions or dependencies.
6. Verify with the smallest meaningful command, then broaden to lint/typecheck/test/build as risk justifies it.

## Documentation Capture (inline, during the session)

Documentation is a standing rule, not a post-session chore. Capture as decisions crystallise, not in a batched review. The Session-End Review is a verification step, not a from-scratch write.

### Glossary — `docs/CONTEXT.md`

For every new domain term introduced this session:

- Domain concept unique to ApxDenta → add inline with a one-line definition and `_Avoid_` synonyms.
- General programming concept (`Promise`, `useEffect`) → skip.
- Implementation detail (file name, config key, table column) → skip.

`CONTEXT.md` must contain zero implementation details. Format: `docs/CONTEXT-FORMAT.md`. Create lazily.

### ADRs — `docs/adr/`

For every design decision this session, check all three:

1. **Hard to reverse** — meaningful cost to change your mind later.
2. **Surprising without context** — a PR reviewer would ask "why?" on this. You're the author, so it won't feel surprising to you. Wait 24 hours, or hand it to a peer.
3. **Real trade-off** — genuine alternatives were considered.

If all three hold, create `docs/adr/NNNN-slug.md` inline using `docs/adr/FORMAT.md`. Scan the dir for the highest existing number and increment. Add an `Affects:` line (see below). If any criterion is missing, skip — don't record decisions that won't be questioned. Create `docs/adr/` lazily.

### Feature memory — `docs/features/<feature>/README.md`, `seams.md`, `debugging.md`

Update the matching feature doc inline for new durable facts, invariants, or recurring debugging lessons in paths you touched. For invariants, prefer code-level capture (a test name, a code comment) over prose — `peripheral set conflict boundary > flags a conflict on the same peripheral set even for a different doctor` is more discoverable than a paragraph.

## ADR Routing — the `Affects:` line

Every ADR ends with an `Affects:` line listing the file paths or glob patterns the decision constrains:

```md
**Affects**: `packages/domain/src/db/prisma/schema.prisma`, `apps/webapp/src/features/reservations/**`
```

When orienting, an agent reads only ADRs whose `Affects:` lines overlap the paths they will touch. This keeps ADR reading cost proportional to the work, not to the cumulative count. The `Affects:` line is required, not optional.

## Session-End Review (before declaring done)

Output one of the following — exactly one:

- `pass: no changes` — nothing to add this session.
- `pass: glossary: added X, Y; adr: 0002-slug.md; routing: updated context-index.md; cross-ref: clean; sharpen: replaced "chair" with "PeripheralSet" in 2 places`

This forces the agent to actively look at what was added and surface contradictions. For every term added to `CONTEXT.md` and every invariant mentioned in an ADR, verify the code matches. If the session said one thing and the code does another, surface it before closing. If a term was used loosely, propose the canonical term from `CONTEXT.md` and update either the doc or the code.

## Repo Notes

- Package manager: Bun (`bun@1.2.8` in `package.json`).
- Monorepo orchestration: Turborepo.
- Main apps: `apps/webapp` and `apps/server`.
- Shared packages: `packages/domain`, `packages/ui`, `packages/schemas`, `packages/email`, and `packages/error`.
- Existing Copilot-specific conventions live in `.github/copilot-instructions.md`; keep shared agent memory in `docs/`.
