# Interactive Visuals (Interactive-First Default)

**Default to interactive HTML; fall back to plain text only when interaction genuinely cannot fit or render.** Whenever the host can render inline HTML, show a native Artifact/preview, or write `interactives/*.html` for opening in a browser, teach and drill through interactive HTML widgets instead of prose lecture walls or static Markdown tables across **all** subjects (languages, linguistics, humanities, science, math, CS):

- **Spatial, directional, or temporal schemas** (particle/preposition trajectories such as Japanese `に` contact point vs `へ` directional arrow, tense/aspect timelines, geometric transforms, memory/data layouts, state machines).
- **Confusable contrasts & boundary conditions** (`confused_with` pairs in `graph.json`, grammar or near-synonym minimal pairs, conditional `P ∧ ¬Q` counterexamples vs `¬P` non-triggers).
- **Multi-group taxonomies & 3+ step flows** (4-group maps of 20 usages, conjugation/case paradigms, historical/legal frameworks, causal chains, parse or algorithm steppers)—never multi-screen Markdown tables.
- **Quantitative & corpus comparisons** (sourced exam/corpus frequencies, probability distributions, benchmark trade-offs, parameter sensitivity).
- **Interactive exploration & answer-free practice** ("what happens if I change X?" sliders/filters, token/sentence slot ordering such as `★` 4-slot scrambles, category sorting, cloze/paradigm tables, exam/isomorphic variants, step fill-ins).

Use plain text for brief follow-ups or when interaction adds nothing or cannot be delivered. When presenting a widget, **never duplicate its full table or lecture in chat prose**—pair it with 2–4 concise sentences and at most one check question.

## 1. File, Theme & Offline Standard

- **Workspace vs chat-scratch copies**:
  - **Reusable course widgets** (core mental models, taxonomy explorers, steppers, and practice widgets worth citing in `notes/` and staging with `git add`, plus all Layer 3 browser files): save the canonical copy at `interactives/<lesson-id>-<topic-slug>.html` and update it in place on edits—never accumulate `<4hex>` copies in `interactives/`.
  - **Orca chat-scratch (`ORCA_CHAT_SCRATCH_DIR`)**: per-chat storage required by `::orca-visual` (§3 Layer 1). For a reusable widget, save `interactives/<lesson-id>-<topic-slug>.html` and copy it to `"$ORCA_CHAT_SCRATCH_DIR/<lesson-id>-<topic-slug>-<4hex>.html"` with a **new `<4hex>` suffix on every render** so `interactives/` stays clean and synced while each chat frame stays distinct. For a quick turn-local Orca visual not archived in `notes/`, writing directly to `"$ORCA_CHAT_SCRATCH_DIR/<lesson-id>-<slug>-<4hex>.html"` alone is fine; copy it to `interactives/<lesson-id>-<topic-slug>.html` first if later citing it in `notes/`.
- **Self-contained, fluid layout**: one complete `.html` file under **512 KB** with inline `<style>`, a readable static first frame before scripts run, and inline `<script>` + data at the end. Never size anything to viewport height (`100vh`, `100dvh`, `min-height: 100vh`)—inline frames auto-fit content height. Keep `body` and the outer container fluid (`width: 100%; box-sizing: border-box;`, never a fixed width or narrow `max-width` like `760px`), with `minmax(0, 1fr)` grid tracks, `viewBox` SVGs at `width: 100%; height: auto;`, and `max-width: 72ch` only on prose paragraphs ([ux-guidelines.md](./ux-guidelines.md) §1).
- **Theme tokens & browser fallbacks**:
  - Style surfaces, text, controls, and charts with host/Orca CSS tokens paired with standalone-browser light/dark fallbacks (`html { color-scheme: light dark; }`), e.g. `background: var(--card, light-dark(#fff, #18181b)); color: var(--card-foreground, light-dark(#171717, #fafafa)); border: 1px solid var(--border, light-dark(#e5e7eb, #27272a));`, pairing hover `var(--accent, light-dark(#f3f4f6, #27272a))` with `var(--accent-foreground, light-dark(#111827, #fafafa))`.
  - Host tokens: `--background`, `--foreground`, `--card`, `--card-foreground`, `--popover`, `--popover-foreground`, `--primary`, `--primary-foreground`, `--secondary`, `--secondary-foreground`, `--muted`, `--muted-foreground`, `--accent`, `--accent-foreground`, `--destructive`, `--destructive-foreground`, `--border`, `--input`, `--ring`, `--radius`, `--font-sans`, `--font-mono`, and `--chart-1` through `--chart-5`.
  - Scripts reading chart/theme tokens need a fallback too: `getComputedStyle(document.documentElement).getPropertyValue('--chart-1').trim() || (matchMedia('(prefers-color-scheme: dark)').matches ? '#60a5fa' : '#2563eb')`.
  - **Never redefine host tokens on `:root`** (those declarations override live theme switching). Put custom tokens under `--viz-*`, and scope any fixed-palette mockup CSS to its inner container.
  - **Dark & light parity**: every surface, border, soft accent tint (`color-mix(in srgb, … 14%, transparent)`), inline SVG stroke/label (`currentColor` or theme tokens), and custom `--viz-*` color must adapt cleanly to **both light and dark themes** with WCAG AA contrast—never hardcode single-theme `#fff`/`#000`, `rgba(255, 255, 255, …)` fills, or low-contrast pale yellow text on light surfaces ([ux-guidelines.md](./ux-guidelines.md) §5).
- **Honest affordances (no dead controls)**:
  - Everything that looks clickable (button, tab, chip, bordered pill, token slot, SVG hotspot, `cursor: pointer`, hover highlight) must perform a real state change by click and keyboard. Render static labels, axis text, and metadata tags as plain text (`cursor: default`, no pill/button border).
  - For lesson/section progress, **omit upcoming sections**, or show plain text (`2/3`) or small borderless status dots with `cursor: default` that differ by fill, not color alone (WCAG 1.4.1): filled green = completed, `var(--foreground, currentColor)` ring with a center dot = current, hollow = pending. Never show named pills or dead tabs for sections not present in the widget.
- **Readable card copy**: put 2+ examples or contrast points in a spaced `<ul>` with one `<li>` each, never `/`-joined on one line; bold only the target form, not whole blocks. A single caption stays a plain sentence. Patterns and markup: [ux-guidelines.md](./ux-guidelines.md).
- **Offline & media**:
  - No `fetch`, XHR, WebSocket, or external API calls. Draw diagrams and spatial schemas as inline SVG. When pictorial detail matters, generate an image with an available image tool or script. Show it directly or embed it as a `data:` URL if the complete Orca HTML stays under 512 KB. Keep the source image for wrap-up if it belongs on a Read Frog card (§3 of the parent skill).
  - External libraries and fonts may load **only** from `cdn.jsdelivr.net`, `unpkg.com`, `cdnjs.cloudflare.com`, `esm.sh`, `fonts.googleapis.com`, and `fonts.gstatic.com`. Use KaTeX from these CDNs only when SVG labels or Unicode are not enough.
  - **`<audio>` and `<video>` cannot load media in Orca inline visuals, even from `data:` URLs.** To share a recording in Orca, save it as its own file in `$ORCA_CHAT_SCRATCH_DIR` (or the workspace only when keeping it in the course) and give its file path in chat, or open standalone HTML in a browser tab.

## 2. Two Classes

**Exploratory** (spatial/directional schemas, grammar/usage contrasts, taxonomy explorers, corpus/distribution charts, eigenvector drag, distribution sliders, truth-table filters, algorithm/parse steppers, numerical experiments): all computation and feedback run locally.

- **Direct manipulation, not tab-only slide decks**: when a multi-view explorer teaches a range/deadline, spatial path, parameter, or substitutable word/particle, give the active view at least one control that changes the model itself—a range scrubber with live `<output>` (`まで` span vs `までに` deadline, parameter shifts), a clickable SVG hotspot, or an in-sentence slot toggle (`公園から` ↔ `公園を`)—so the diagram and caption respond together, instead of tabs that only swap static SVGs. A static two-column contrast (below) still stands on its own. Patterns: [ux-guidelines.md](./ux-guidelines.md) §6.
- **Side-by-Side Contrast & Spatial Schema**, for two confused concepts (`confused_with` in `graph.json`), spatial/directional/temporal pairs (`に` pin/contact target vs `へ` path arrow; `まで` span vs `までに` deadline; tense/aspect timelines), or missed boundary conditions: a minimal two-column inline SVG with the contrasted structures or conflated vs true boundary, at most 2 high-contrast accent colors (`--chart-1`, `--chart-2`, or `--viz-*`), one sentence under each column naming the difference, and a short legend; takes no graded input. For a conditional rule `∀x (P(x) → Q(x))`, show the real counterexample (`P ∧ ¬Q`) apart from a `¬P` case, which never triggers the rule and so cannot violate it.
- **Taxonomy & Quantitative Explorer**, for 4+ items across 2–5 categories (e.g. 20 usages in 4 semantic groups, inflection/case tables, historical/legal classifications) or skewed empirical/corpus counts: show one category + concise real examples at a time (or a `--chart-1`..`--chart-5` scale chart), replacing long Markdown tables. For 3+ categories or tab labels that might wrap, use a **left vertical tab rail + right content pane** that stacks adaptively in narrow containers (e.g. CSS `@container` or flex wrap) instead of wrapped top pills learners overlook; mark the active tab beyond color alone (left accent bar + subtle fill + bold label, WCAG 1.4.1), and wire `role="tablist" aria-orientation="vertical"` with `↑` / `↓` keyboard switching (WAI-ARIA APG; markup in [ux-guidelines.md](./ux-guidelines.md) §3). The rail holds only live tabs that switch views in this widget (§1).
- **Progressive Build-Up Diagram**, for a mechanism, syntactic/logical derivation, or flow with 3 or more parts or steps: never one all-at-once diagram with every detail, which is a reference sheet, not teaching. Add one part or edge per step (`A → B`, then `C`, then the feedback edge) with one stepper (`Previous` / `Next`) highlighting the new piece under a one-sentence caption (using successive Mermaid/ASCII diagrams only when `.html` cannot be written or opened at all).

**Practice** (token/sentence slot ordering such as `★` 4-slot scrambles, category sorting, cloze/paradigm tables, exam/isomorphic variant drills, proof-line completion, row-reduction fill-ins, derivation checkpoints, core-step code fill-ins):

1. Never put answers, expected values or target orderings/mappings, regex matchers, hashes, or pass/fail logic anywhere in HTML, JS, or `data-*` attributes. Learners can read the source, and client-side matching misgrades equivalent answers. Never put a Practice form in the same file as an Exploratory diagram that explains the rule it tests or shows verdicts (`✓`/`✗`, true/false labels, takeaway captions): when building both, build and present **two separate HTML files** — the exploratory diagram first, then a separate practice widget whose figures/tokens show only the neutral problem setup (given shuffled tokens, raw shapes, tables, or unlabeled cases).
   - Bad: putting exploration and practice in one file, storing the right slot order in JS, or generating only `L01-topic-practice.html` and omitting the exploratory HTML file when asked for both.
   - Good: two separate files (`interactives/L01-topic-explore.html` + `interactives/L01-topic-practice.html`, plus fresh `-<4hex>.html` scratch copies in Orca) — one exploratory diagram, one answer-free practice page.
2. Check only completeness locally (e.g. "Slot 3 is empty" or "Step 2 is blank").
3. Serialize the learner's text inputs, chosen token order, or category mapping into readable text and send it back: call the host's callback where one exists, and always keep a **Copy Response for Agent** button that tries `navigator.clipboard.writeText`, falls back to `document.execCommand("copy")` on a temporarily unhidden `<textarea>` (iframes without `clipboard-write`, non-secure origins where `navigator.clipboard` is undefined), and leaves the read-only `<textarea>` visible and selected only when both fail.

```html
<div class="viz-actions">
  <button type="button" id="copy-btn">Copy Response for Agent</button>
  <span id="copy-status" aria-live="polite"></span>
</div>
<textarea id="payload" readonly hidden rows="4"></textarea>
<script>
  function buildSubmission() {
    const v = (id) => document.getElementById(id)?.value?.trim() || "(empty)";
    const t = (id) => document.getElementById(id)?.textContent?.trim() || "(empty)";
    return ["[Practice Submission — L07 Particle Ordering / Steps]",
      `1. Order or Step 1: ${t("slot-1")} -> ${t("slot-2")} -> ${t("slot-3")} -> ${t("slot-4")}`,
      `2. Target / Step 2: ${v("step-2")}`].join("\n");
  }
  function copySync(box) {
    box.hidden = false;
    box.focus({ preventScroll: true });
    box.select();
    box.setSelectionRange(0, box.value.length);
    try { return document.execCommand("copy"); } catch { return false; }
  }
  const btn = document.getElementById("copy-btn");
  btn.addEventListener("click", async () => {
    const box = document.getElementById("payload");
    box.value = buildSubmission();
    let copied = false;
    try { await navigator.clipboard.writeText(box.value); copied = true; } catch {}
    if (!copied) copied = copySync(box);
    box.hidden = copied;
    if (copied) btn.focus({ preventScroll: true });
    document.getElementById("copy-status").textContent = copied
      ? "Copied. Paste it into the chat."
      : "Copy the text below into the chat.";
  });
</script>
```

## 3. Three-Layer Host Delivery (`providers.ui`)

With `providers.ui = "auto"`, walk **Layer 1 → Layer 2 → Layer 3** and pick the highest layer available in this session (explicit `"orca"`, `"claude"`/`"codex"`, or `"cli"` targets that layer and falls down the chain if unavailable):

| Layer | Host / Condition | Delivery |
| :- | :- | :- |
| **Layer 1 — Orca inline** (`ui = "orca"`, or `"auto"` when `ORCA_CHAT_SCRATCH_DIR` is set and writable) | Check `ORCA_CHAT_SCRATCH_DIR` (`printenv ORCA_CHAT_SCRATCH_DIR`; PowerShell: `$env:ORCA_CHAT_SCRATCH_DIR`). | Write or copy the `< 512 KB` `.html` file directly into `"$ORCA_CHAT_SCRATCH_DIR/<name>-<4hex>.html"` (quote the path—macOS paths contain spaces; bare filename `^[A-Za-z0-9._-]+\.html$`, fresh name every render; sync `interactives/<lesson-id>-<topic-slug>.html` when archiving). Then place `::orca-visual{file="<name>-<4hex>.html" title="<Title>"}` on its own line outside any code block (`file` is bare filename, never a path; `title` optional; at most 8 per reply; never `<audio>`/`<video>`). If `ORCA_CHAT_SCRATCH_DIR` is unset or unwritable, skip `::orca-visual` and fall down to Layer 2/3. |
| **Layer 2 — Native interactive GUI** (`ui = "claude"` / `"codex"`, or `"auto"` in Claude Desktop/Web, Antigravity IDE, Cursor, Codex App preview) | Host exposes native inline HTML visuals, Artifacts, or an embedded preview panel. | Render directly in the host's native interactive surface/Artifact (wiring any exposed callback for practice submissions) and save canonical reusable widgets to `interactives/<lesson-id>-<topic-slug>.html`. |
| **Layer 3 — Terminal / browser file** (`ui = "cli"`, or `"auto"` in Claude Code CLI, Codex CLI, standalone `agy` CLI) | No inline HTML frame in chat, workspace is writable. | Save `interactives/<lesson-id>-<topic-slug>.html` for the learner to open in a browser and print its path + a 1–2 line orientation in chat. Fall back to plain text / Mermaid / ASCII **only** when `.html` cannot be written or opened at all. |

## 4. Contract & Invariants

- **Domain**: `Turns` = teaching and drill turns (`SubstantiveStep(t)` = interaction helps the learner explore or practise and `t` teaches or drills a core concept, contrast, taxonomy, multi-step flow, data/spatial/temporal model, quantitative comparison, or multi-part/exam exercise, false for 1–2 sentence acknowledgments, nudges, clarifications, or wrap-up confirmations; `MediaUnsupported(t)` = `t` is pure audio/video playback unsupported by HTML here); `Visuals` = HTML widgets built under this guide (`file(v)` = the HTML file or Artifact holding `v`, `Explanations(w)` = visuals explaining the rule practice widget `w` tests or showing verdicts/takeaways); `ScratchDir` = the directory named by `ORCA_CHAT_SCRATCH_DIR`, `ScratchWritable` = `ORCA_CHAT_SCRATCH_DIR` is non-empty and writable, `HasNativePreview` = host provides Layer 2 native inline visuals/Artifacts/preview, `WorkspaceWritable` = host can write `interactives/*.html` for the learner to open, `CanDeliverHTML` = `ScratchWritable ∨ HasNativePreview ∨ WorkspaceWritable`, `AutoUI` = `providers.ui = "auto"`, `Layer(v) ∈ {L1_OrcaInline, L2_NativePreview, L3_WorkspaceHTML}` = channel used for `v ∈ Visuals`; `Replies` = assistant messages, `Directives` = individual `::orca-visual{…}` occurrences emitted in this chat with `visual(d) ∈ Visuals` and `fileArg(d)` = `d`'s `file` attribute, `MatchesRegex(s, p)` = string `s` matches regex `p`; `URLs(v)` = external URLs referenced in `v`, `AllowedCDNs` = `{cdn.jsdelivr.net, unpkg.com, cdnjs.cloudflare.com, esm.sh, fonts.googleapis.com, fonts.gstatic.com}`; `CSSVars(v)` = CSS/JS custom properties read or declared in `v`, `HostTokens` = the §1 host/Orca theme tokens, `LocksOuterShellWidth(v)` = `v` gives `body` or its outer container a fixed width or a `max-width` narrower than its frame; `Elements(v)` = visible UI elements rendered in `v` (`LooksClickable(e)` = `e` renders as a button, tab (top bar or vertical rail), chip, bordered pill, SVG hotspot, or token slot, or uses `cursor: pointer` or interactive hover styling; `RespondsToClick(e)` = `e` is wired to perform a real state change, input, or action in `v` via pointer and keyboard; `ShowsProgressOrUpcoming(e)` = `e` depicts lesson or multi-section progress beyond `v`'s own interactive views, or names an upcoming/locked section not interactive in `v`).
- **Pre**: `(∃t ∈ Turns: SubstantiveStep(t) ∧ CanDeliverHTML ∧ ¬MediaUnsupported(t)) ∨ UserRequestedVisual`.
- **Post**: `∀v ∈ Visuals: DeliveredOn(v, Layer(v)) ∧ (ArchivedInWorkspace(v) ∨ Layer(v) = L3_WorkspaceHTML → SavedAtCanonicalInteractivePath(v))`.
- **Invariants**:
  - **Interactive-first default** (`∀t ∈ Turns: SubstantiveStep(t) ∧ CanDeliverHTML ∧ ¬MediaUnsupported(t) → DeliversInteractiveHTML(t) ∧ ¬DumpsStaticWall(t)`): default to interactive HTML instead of prose walls or static Markdown tables on every substantive teaching/drill step; vacuously permits plain text when `¬SubstantiveStep(t)` (1–2 sentence follow-ups/nudges/chitchat), `MediaUnsupported(t)`, or `¬CanDeliverHTML`, and forbids duplicating the widget's full table in chat.
  - **Three-layer host cascade** (`∀v ∈ Visuals: AutoUI → (ScratchWritable → Layer(v) = L1_OrcaInline) ∧ (¬ScratchWritable ∧ HasNativePreview → Layer(v) = L2_NativePreview) ∧ (¬ScratchWritable ∧ ¬HasNativePreview ∧ WorkspaceWritable → Layer(v) = L3_WorkspaceHTML)`): under `"auto"`, always prefer Orca inline first, native GUI preview/Artifacts second, and `interactives/<lesson-id>-<topic-slug>.html` browser files third before ever dropping to plain text.
  - **Self-contained, fluid & theme-safe** (`(∀v ∈ Visuals: Rendered(v) → ByteSize(v) < 524288 ∧ ¬UsesViewportHeight(v) ∧ ¬LocksOuterShellWidth(v) ∧ HasStaticFirstFrame(v)) ∧ (∀v ∈ Visuals, ∀u ∈ URLs(v): LoadsExternal(v, u) → StaticAssetOn(u, AllowedCDNs)) ∧ (∀v ∈ Visuals, ∀tok ∈ CSSVars(v): tok ∈ HostTokens → HasFallback(v, tok) ∧ ¬DefinedOnRoot(v, tok))`): stay under 512 KB with a fluid `width: 100%` outer shell (no `100vh` or fixed/narrow outer `max-width`), make no network calls outside `AllowedCDNs`, and give every host token a fallback without redefining it on `:root` (`--viz-*` custom tokens on `:root` are fine).
  - **Honest affordances** (`∀v ∈ Visuals, ∀e ∈ Elements(v): (LooksClickable(e) → RespondsToClick(e)) ∧ (ShowsProgressOrUpcoming(e) → ¬LooksClickable(e))`): never style static labels, progress, or upcoming/locked sections as pills, chips, tabs, or buttons; plain text, a `2/3` counter, or borderless status dots satisfy it, and omitting progress adds no element to check. For other elements, `¬ShowsProgressOrUpcoming(e)` makes only the second implication vacuously true.
  - **Practice anti-cheat & separation** (`∀v ∈ Visuals: IsPractice(v) → ¬EmbedsAnswer(v) ∧ ¬LocalGrade(v) ∧ HasCopyFallback(v) ∧ (∀e ∈ Explanations(v): file(v) ≠ file(e))`): practice widgets never store answers, target orderings, hashes, regexes, or grading logic, never share a file with an exploratory rule/verdict diagram, and always include a copyable submission fallback.
  - **Orca inline protocol & workspace sync** (`(∀d ∈ Directives: ScratchWritable ∧ WrittenDirectlyIn(visual(d), ScratchDir) ∧ MatchesRegex(fileArg(d), "^[A-Za-z0-9._-]+\\.html$") ∧ (∀d' ∈ Directives: d' ≠ d → fileArg(d') ≠ fileArg(d)) ∧ StandaloneOutsideFence(d) ∧ ¬LoadsMediaElement(visual(d))) ∧ (∀r ∈ Replies: HasDirective(r) → CountDirectives(r) ≤ 8) ∧ (∀v ∈ Visuals: (ArchivedInWorkspace(v) ∨ Layer(v) = L3_WorkspaceHTML → SavedAtCanonicalInteractivePath(v) ∧ ¬HasHexSuffixInWorkspace(v) ∧ WorkspaceMatchesLatest(v)) ∧ (CitedInRecap(v) → ArchivedInWorkspace(v)))`): emit `::orca-visual` only for a fresh bare `.html` file written directly in `$ORCA_CHAT_SCRATCH_DIR` (outside code blocks, ≤ 8 per reply, no `<audio>`/`<video>`), and keep reusable, Layer 3, or recap-cited widgets synced at `interactives/<lesson-id>-<topic-slug>.html` without `<4hex>` clutter.
