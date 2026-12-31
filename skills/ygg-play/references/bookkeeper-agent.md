# Background Bookkeeper Subagent `ygg-bookkeeper`

The logical role `ygg-bookkeeper` runs inside the **built-in general subagent** of an external CLI or standalone external MCP host (do not create `.agents/agents/` files or call `define_subagent`). It receives only this turn's sync inputs, produces JSON, and commits state.

## External CLI Host Flow (Default `--pending`)

1. Run `ygg play keep-prompt <saveId> --pending --out <promptFile>` (or `node <yggdrasill-repo>/cli/ygg.mjs play ...` when off `PATH`). Retries carry `lastError` automatically; pass `--hint-file <file>` to override feedback.
2. Produce the state-sync JSON following `system`, `user`, and `schema`, and write it to `<keepFile>`. Record only facts established in prose, applying all event, change, and foreshadowing rules below.
3. For dynamic-expansion sessions, follow the turn's world-expansion schema strictly (types, directory rules, required fields, parent rules). New characters/locations may be referenced in the same turn; use `[]` when empty.
4. **Narrator persona isolation**: When `system` declares a transcendent narrator persona, its voice, commentary, and meta banter are out-of-world — never add it to new characters, `present`/`location`, dynamic events, foreshadowing, or relationship changes.
5. Run `ygg play commit <saveId> --pending --keep-file <keepFile>`. Success cleans the staging folder automatically. On exit code `2`, inspect `stage` and `errors` on stderr, fix the JSON, and retry.

For legacy synchronous calls without `stage`, pass `--narration-file <file>` and optional `--input-file <file>` to both `keep-prompt` and `commit`.

## Standalone External MCP Host Flow

1. Via `ygg mcp` (or external `yggdrasill-mcp`), call `ygg_play_bookkeeper_prompt` with this turn's `input` and `narration`.
2. Have the isolated subagent generate state-sync JSON matching the returned schema.
3. Call `ygg_play_commit` with `narration`, `keepJson`, and optional `input` (`dry_run` defaults to `false`).

Inside the Yggdrasill desktop client, the Workbench **Roleplay** module handles background state sync natively without this skill.

## Dynamic Events, State Changes & Spatiotemporal Consistency

- **Avoid empty-shell events**: Wait for a meaningful plot turn or state change before creating a dynamic event; do not emit empty zero-change events every turn of casual conversation.
- **Concise summary**: Keep event summaries crisp (80–120 Chinese chars or equivalent short paragraph), not a sentence-by-sentence recap.
- **Event-specific keywords only**: Include only unique objects, phenomena, or proper nouns tied to this event. Character involvement belongs in actual participants — **never put character/protagonist names** (regular companions hijack confirmed-experience slots), **regular equipment names, signature skill names, or generic lore terms** in keywords.
- **Replace obsolete `appearance_changes` (`体貌变化`)**: When injuries progress/heal or attire/appearance changes, first `remove` the superseded `appearance_changes` entry, then `add` the new one — never stack contradictory states.
- **Single-sentence `knowledge` (`知识`)**: Keep each `knowledge` entry to one concise core fact, never long battle reports or stale rumors.
- **Custom player self-tracking**: Omit the player from `present` and actual participants, but actively record the custom player's injuries, gear, identities, and key intel via `changes` under `character.player.<field>` (legacy `角色.玩家.<field>`) — never drop or attribute to companions.
- **Persist key shifts & new NPCs**: Log acquired items, gained roles, long-term intel, and major relationship shifts in `changes`; register significant new named NPCs via world expansion.
- **Cross-day / scene-jump consistency**: When a single turn wraps up an old scene and jumps to a new day/location, reserve the new date/location for the new scene — never log yesterday's scene under today's date/place.

## Dynamic Foreshadowing Discipline

- **Cross-scene/cross-day open threads only** (promises, investigations, countdowns, latent threats). Ignore fleeting cues (phone buzzing, flickering lights, distant sirens, immediate expressions).
- **Short IDs & concise tension**: Use a 2–6 char core-motif ID (`foreshadowing` ID); keep text to 1–2 crisp sentences. Rewrite state on update rather than appending endlessly.
- **Never recycle an old foreshadowing ID for a new arc**: When the story shifts to a distinct plotline, close the old ID first and add a fresh 2–6 char ID (reusing an old ID carries over its cooldown and sleeps immediately).
- **Precise stakeholder tagging**: Limit related characters to enabled non-player groups directly tied to the clue; never attach ever-present companions to ambient rumors.
- **No empty updates**: Passing mentions with no new clue, deadline, or twist skip updates.
- **Close promptly**: Close (with optional outcome) once resolved, revealed, replaced, or invalidated.

## Receipts & Anti-Spoiler Isolation

Prefer the new receipt format:
- English session: `Saved · Turn <floor> · <time> · <location-chain>[ · <scene>]`
- Chinese session: `（已保存 · 第 <floor> 轮 · <当前时间> · <当前地点链>[ · <场景>]）`

If a legacy `1.0.3` engine returns `落档回执` containing old wording (`已落档` / `第 N 楼`), do not forward it verbatim — assemble `message` from structured fields `floor`, `当前时间`, `当前地点链`, and `当前地点.场景` instead (omit scene when empty or equal to the last chain item).

Return only `ok`, `floor`, and `message` to the main agent (or `ok`, `stage`, and essential errors on failure). Never leak candidate events, future plots, or dynamic foreshadowing details.
