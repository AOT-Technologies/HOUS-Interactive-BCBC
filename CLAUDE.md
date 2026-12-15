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

### Fix Conventions (client decisions and reviews, 2026-12-03 to 2026-12-14)

The client reviews every delivery with their `amendment-review` checker. `F:\Sonia\Projects\BC_Building\releases\validate-release.py` runs the same checks; a fix must pass it with 0 errors.

**Comments and tags**
- Add no comments for a fix: no `<!-- -->` in XML/XSL, no `//`, `/* */` or `{/* */}` in code, no `AOT:` tag (`AOT:` anywhere in `xmls/` is an error).
- Put no ticket keys, issue refs or IDs (`BBC-`, `BCBCV-`, `CF-`, `CL-`, `Issue N`, `CLAUDE-AUTOFIX`, `bcbc-xml-fix`) and no AI tool names in the files.
- Leave existing comments alone unless asked.

**Amendment ids**
- Series per Part, zero-padded to 3 digits: `bc-NNN`; Part 1 `bc-p1-NNN`; Part 2 `bc-part2-NNN`; Ministerial Orders `bc-mo-YYYY-NN-NNN` (YYYY and NN from the MO file name). All files of a Part share one series (Part 3 FIN_1 + FIN_2, Part 9 FIN_1 to FIN_4).
- A new id is exactly the next number after the series maximum (max+1, max+2, ...). Part 9 ends at `bc-1049`, Part 3 at `bc-674` (2026-12-15). Never jump to a far-off range such as `bc-2xxx` (client review 2026-12-14: `bc-2600` had to be `bc-1029`).
- Take the number after merging the latest `develop` and after checking the client's latest repo: amendments added on other branches, and ids the client assigned in their repo (`bc-1023` to `bc-1028` in Part 9), use numbers too.
- After a merge, check the ids teammates added: ids not yet delivered to the client that break the series are renumbered to continue it.
- No suffixes or custom styles (`bc-153-1`, `bc-018-t1`, `bc-NNNa`, `bc-custom-`, `bc-qa-`, `bc-autofix-`): a split gets new plain numbers.
- Never renumber or rename an id the client already has; the ids link to the Word source and earlier reports (client review 2026-12-11: the 320-id Part 9 rename was reverted).
- One exception: an id used twice in a Part is an error even when the client's original data already repeated it. Renumber the copy in the later file to the next free number and keep its `sequence` (client review 2026-12-15: Part 9 `bc-341`/`bc-342` in FIN_2 and FIN_3; 13 repeats renumbered to `bc-1037` to `bc-1049`). List each old and new id in the deployment report.

**Amendment XML**
- Attribute order `id`, `sequence`, `description`. `sequence` is a number (decimals such as `78.1` are fine), unique in its file, 1000 or more in MO files; place the amendment next to related ones in sequence order.
- `<new-content source="bc">`; `<delete/>` empty; indentation as in the rest of the file.
- Element ids copy the canonical form (`nbc.divB.part5.sect9.subsect3.art5.sent2`, `...table1.row189`, `nbc.divBV2.part9...` for Part 9, `...appendix.appnoteN`); a replaced element keeps the target's id; child ids sit under their parent's id; no id repeats inside one new-content.
- Every target `id`, `parent-id`, `reference-id` and `table-id` exists. Two replaces on one id: the first by sequence wins, and a later MO revision can override an overlay change, so check the MO files too.
- Tables: count columns, `colspan` and `rowspan` against the table's `tgroup cols`.

**Descriptions**
- `Correct content|reference|punctuation|standard reference|alignment|formatting at <location>` or `Add missing content at <location>`, in the file's existing location format (`Sentence 5.9.3.5.(2)`, `Table 1.3.1.2 row316`, `Note A-5.9.2.2.`).
- An amendment that only deletes starts with `Delete`: `Delete introduction in Notes to Part 8`, `Delete row B-4 in Table 9.10.2.1.` (client review 2026-12-14).
- No free text such as "..., as in the PDF", no colon-style summaries and no issue numbers: the commit message says why.

**Links and terms**
- Internal and term `ref` targets exist and are not removed by a `<delete/>`. A new delete: check that no live link still points at what it deletes (a link inside content that is itself deleted is fine).
- Term refs use the glossary definition id (`fr-rtnc-`). Do not remove a `<ref type="term">` link from text the PDF prints in italics, even when the term is missing from the glossary (client review 2026-12-11: MO 03 "enclosure", "travel distance").
- A link to something the PDF does not have becomes plain text as printed (Part 10 Note A-10.2.3.3.(2) "Article 10.3.1.4.").

**Ministerial Orders**
- A `<revision id>` names the Order item that made the change; within the same Order the revisions inside an amendment carry that amendment's own id, also after a split (`bc-mo-2024-03-013` holds `...-03-013` revisions).
- `effective-date` is YYYY-MM-DD; `<note>` names the Order (`Ministerial Order BA 2024 NN`); keep the legal wording.

**Files and delivery**
- The repo stores LF; this PC checks out CRLF. Never copy files to the client by hand: `make-release.sh` writes LF (client review 2026-12-11: 46,049 CRLF diff lines). Keep the UTF-8 BOM as it was; no tabs or trailing spaces on added lines.
- Never commit anything under the pipeline's `output/`.
- A deployment report goes to `F:\Sonia\Projects\BC_Building\releases\DEPLOYMENT-REPORTS\<batch>.md`, not into the release folder. It covers changes by ticket, amendments (new, changed and renamed ids), files, and notes for the reviewer.
- Prefer changing existing files over adding new ones; tell the reviewer when a new file is unavoidable.
- Commit message: one line, `<ticket no>: <short summary>`, e.g. `BBC-382: Left-align Table 3.6.3.1. as in the PDF`. No `AOT:` prefix and no body. Several tickets: `BBC-381, BBC-382: ...`.
