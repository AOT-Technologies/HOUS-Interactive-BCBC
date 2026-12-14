# CLAUDE.md

## Project Documentation

Before starting any task, read the relevant documentation in the `docs/` folder:

- `docs/README.md` - Documentation index and navigation
- `docs/USER-FLOW.md` - User flow documentation for all pages and interactions
- `docs/architecture/PLAN.md` - Product overview, architecture, and technical design
- `docs/architecture/PROJECT-STRUCTURE.md` - Project structure, directory layout, and data flow
- `docs/guides/COMMANDS.md` - Common commands and build scripts
- `docs/guides/BC-DESIGN-SYSTEM.md` - BC Design System components, CSS variables, and Figma integration rules
- `docs/architecture/CONTENT-RENDERING-STRATEGY.md` - End-to-end content rendering pipeline
- `docs/architecture/CONTENT-MARKERS.md` - Bracket marker syntax and rendering
- `docs/guides/HOW-TO-ADD-NEW-VERSION.md` - Adding a new BC Building Code version

### Specifications

Detailed requirements, design decisions, and implementation tasks:

- `docs/specs/requirements.md` - User stories and acceptance criteria
- `docs/specs/design.md` - Architecture, state management, and design principles

These documents contain essential context for understanding the project architecture, coding standards, and design patterns used in this codebase.

## Change Management

Before implementing any changes:
1. Analyze potential impacts on existing functionality
2. Preserve all current working features
3. Seek user confirmation before proceeding with modifications that could affect other parts of the codebase

### Data File Rule

- Do not fix issues by directly editing source JSON files in `data/source/`.
- Do not fix issues by directly editing generated JSON files in `apps/web/public/data/`.
- Fix the underlying parser, transformation, generation, or rendering logic instead, then regenerate derived data when needed.

### Fix Conventions (client decision, 2026-12-03)

- Add no comments for a fix: no `<!-- -->` in XML/XSL, no `//`, `/* */` or `{/* */}` in code, no `AOT:` tag.
- Put no ticket keys, issue refs or IDs (`BBC-`, `CF-`, `CL-`, `CLAUDE-AUTOFIX`, `bcbc-xml-fix`) in the files.
- Leave existing comments alone unless asked.
- New amendments: `id="bc-NNN"`, the next number after the series maximum in that Part (continue the series: Part 9 ends at `bc-1028`, so the next is `bc-1029`; never jump to a far-off range such as `bc-2xxx`); all files of a Part share one series (Part 3 FIN_1 + FIN_2, Part 9 FIN_1 to FIN_4); Ministerial Order items `bc-mo-YYYY-NN-NNN`; within the same Order, the `<revision id>`s inside an amendment carry that amendment's own id, also after a split (`bc-mo-2024-03-013` holds `…-03-013` revisions).
- Take the number after merging the latest `develop` and after checking the client's latest repo: amendments added on other branches, and ids the client assigned in their repo, use numbers too. No suffixes (`bc-153-1`, `bc-018-t1`): a split gets new plain numbers.
- Do not remove a `<ref type="term">` link from text the PDF prints in italics, even when the term is missing from the glossary.
- Never renumber or rename an existing amendment id; the ids link to the Word source and earlier reports.
- Prefer changing existing files over adding new ones; tell the reviewer when a new file is unavoidable.
- Amendment descriptions: `Correct <category> at <location>` or `Add missing content at <location>`; an amendment that only deletes starts with `Delete …` (`Delete introduction in Notes to Part 8`).
- Commit message: one line, `<ticket no>: <short summary>`, e.g. `BBC-382: Left-align Table 3.6.3.1. as in the PDF`. No `AOT:` prefix and no body. Several tickets: `BBC-381, BBC-382: ...`.
