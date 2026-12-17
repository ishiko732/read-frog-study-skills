# Interactive Widget UX Guidelines

Practical fluid layout, navigation, direct-manipulation, signifier, accessibility, typography, and light/dark theming patterns for HTML widgets built under [interactive-visuals.md](./interactive-visuals.md), grounded in NN/g usability research, the W3C WAI-ARIA Authoring Practices Guide (APG), and WCAG 2.2 (SC 1.4.1 Use of Color, SC 1.4.3 / 1.4.11 Contrast, SC 2.1.1 Keyboard, SC 2.4.7 Focus Visible).

## 1. Fluid Window-Adaptive Layout & Vertical Tab Rails (NN/g)

- **Fluid outer shell**: give `body` and `.viz-shell` `width: 100%; box-sizing: border-box;` and `0.75rem–1rem` padding, never a fixed width or narrow `max-width` (`760px`), which strands the widget mid-window in wide browsers and cramps narrow chat frames. Use `minmax(0, 1fr)` grid tracks (`minmax(11rem, 15rem) minmax(0, 1fr)` for rail + pane, `repeat(2, minmax(0, 1fr))` for contrast columns) so long content cannot overflow, `viewBox` SVGs with `display: block; width: 100%; height: auto;`, and `max-width: 72ch` only on prose `<p>`.

- **Never wrap horizontal tabs onto multiple rows**: horizontal tabs rely on sitting in a single row directly attached to the panel beneath them. When 3+ multi-word labels (e.g. `① 工具・方法`, `② 材料・构成`, `③ 范围・场所`, `④ 原因・基准`) wrap into two rows of rounded pills, upper-row tabs lose their spatial connection to the panel, resemble static tag clouds, and cause learners to stop after reading panel ① without clicking ②–④.
- **Prefer a left vertical tab rail + right content pane** whenever a widget has **3+ categories** or labels that could wrap:
  - Reads top-to-bottom like a compact table of contents alongside the active content.
  - Adapts to narrow inline frames or split panes via **CSS `@container`** (or intrinsic `flex-wrap`) into a single-column vertical list above the panel—avoid hardcoded viewport pixel breakpoints, and never collapse into multi-row wrapped pills.
  - **Active state beyond color alone (WCAG 1.4.1)**: combine a `3px` inline-start accent bar (`var(--primary, light-dark(#2563eb, #60a5fa))`), a subtle surface fill (`var(--accent, light-dark(#f4f4f5, #27272a))`), and `font-weight: 600` (vs `400` on inactive tabs), plus `aria-selected="true"`.
  - **Completion cues**: optionally show a subtle `✓` on visited tabs or compact `Prev` / `Next` step buttons at the bottom of the pane so learners step through every group.

## 2. False Signifier Checklist

Every visual cue of clickability must match real behavior ([interactive-visuals.md](./interactive-visuals.md) §1, §4):

| Element | Avoid (False Signifier) | Use Instead |
| :- | :- | :- |
| **Static metadata** (POS, level, rule tag) | Bordered pill/chip, button box, `cursor: pointer`, or hover fill | Plain muted text (`color: var(--muted-foreground, light-dark(#52525b, #a1a1aa)); cursor: default;`), typographic separator (`·`), no control border |
| **Lesson / multi-section progress** | Header pills (`✓ 第 1 组`, `第 2 组`) styled like category tabs | **Omit**, or render plain `2/3` text or small borderless dots (`cursor: default`, no hover) that differ by fill, not color alone (WCAG 1.4.1): filled green = completed, `var(--foreground, currentColor)` ring with a center dot = current (adapts to light and dark themes; never pure `#fff`, which vanishes on light cards), hollow = pending |
| **Upcoming / locked sections** (taught in a later turn) | Named pill, muted tab, or `<button disabled>第 3 组</button>` | **Omit completely** from the widget and its tab rail |
| **Static diagram / axis labels** | Pill box, hotspot ring, `cursor: pointer`, or hover highlight | Plain SVG `<text>` (`fill: currentColor; cursor: default; pointer-events: none;`), reserving bordered/tinted hit areas for real clickable SVG hotspots (§6) |
| **On-image scene label cards** (§10) | Always-on card-wide button/hover styling in reading mode, bare unbacked text that vanishes over pixels, or pushing core labels into tabs below | Compact opaque `.viz-card` in low-detail image pockets: card body stays static in reading mode (`cursor: default`, `¬LooksClickable`, with only its optional `§11` speaker icon button interactive) and switches to `? ①` reveal controls (`cursor: pointer`, dashed accent border) while the explicit occlusion self-test toggle is active |

## 3. Minimal Fluid Shell & Vertical Tab Rail (`@container` + WAI-ARIA APG)

Follows the WAI-ARIA APG Vertical Tabs pattern inside a fluid `width: 100%` container: `role="tablist"` with `aria-orientation="vertical"`, roving `tabindex` (`0` on the selected tab, `-1` on inactive tabs so `Tab` moves directly from the active tab into the panel), `ArrowUp` / `ArrowDown` / `Home` / `End` keyboard switching, and a readable static first frame before JS runs.

```html
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html { color-scheme: light dark; }
  body {
    margin: 0;
    padding: 0.75rem 1rem;
    background: var(--background, light-dark(#ffffff, #09090b));
    color: var(--foreground, light-dark(#18181b, #fafafa));
  }
  /* Fluid outer shell: fill available frame/window width; never set a narrow max-width */
  .viz-shell {
    width: 100%;
    container-type: inline-size;
  }
  .viz-split {
    display: grid;
    grid-template-columns: minmax(11rem, 15rem) minmax(0, 1fr);
    gap: 0.75rem;
    align-items: start;
  }
  /* Stack adaptively when the container is too narrow for rail + pane side by side */
  @container (max-width: 32rem) {
    .viz-split { grid-template-columns: minmax(0, 1fr); }
  }
  .viz-rail {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }
  .viz-tab {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.5rem 0.625rem;
    border: 1px solid transparent;
    border-inline-start-width: 3px;
    border-radius: var(--radius, 0.375rem);
    background: transparent;
    color: var(--muted-foreground, light-dark(#52525b, #a1a1aa));
    font: inherit;
    font-weight: 400;
    text-align: start;
    cursor: pointer;
  }
  .viz-tab:hover {
    background: var(--accent, light-dark(#f4f4f5, #27272a));
    color: var(--accent-foreground, light-dark(#18181b, #fafafa));
  }
  .viz-tab[aria-selected="true"] {
    border-color: var(--border, light-dark(#e4e4e7, #27272a));
    border-inline-start-color: var(--primary, light-dark(#2563eb, #60a5fa));
    background: var(--accent, light-dark(#f4f4f5, #27272a));
    color: var(--accent-foreground, light-dark(#18181b, #fafafa));
    font-weight: 600;
  }
  .viz-tab:focus-visible {
    outline: 2px solid var(--ring, light-dark(#2563eb, #60a5fa));
    outline-offset: 1px;
  }
  .viz-visited { font-size: 0.75rem; }
  .viz-pane {
    padding: 0.875rem 1rem;
    border: 1px solid var(--border, light-dark(#e4e4e7, #27272a));
    border-radius: var(--radius, 0.5rem);
    background: var(--card, light-dark(#ffffff, #18181b));
    color: var(--card-foreground, light-dark(#18181b, #fafafa));
  }
  .viz-pane > p {
    margin: 0;
    max-width: 72ch; /* Cap long prose measure only, never the outer shell */
  }
  .viz-examples {
    margin: 0.5rem 0 0;
    padding-inline-start: 1.25rem;
    line-height: 1.65;
  }
  .viz-examples li + li { margin-top: 0.375rem; }
</style>

<div class="viz-shell">
  <div class="viz-split">
    <div class="viz-rail" role="tablist" aria-orientation="vertical" aria-label="Usage categories">
      <button type="button" class="viz-tab" role="tab" id="tab-1" aria-selected="true" aria-controls="panel-1" tabindex="0">
        <span>① 工具・方法</span><span class="viz-visited">Visited</span>
      </button>
      <button type="button" class="viz-tab" role="tab" id="tab-2" aria-selected="false" aria-controls="panel-2" tabindex="-1">
        <span>② 材料・构成</span><span class="viz-visited"></span>
      </button>
      <button type="button" class="viz-tab" role="tab" id="tab-3" aria-selected="false" aria-controls="panel-3" tabindex="-1">
        <span>③ 范围・场所</span><span class="viz-visited"></span>
      </button>
    </div>

    <div class="viz-panels">
      <section class="viz-pane" role="tabpanel" id="panel-1" aria-labelledby="tab-1" tabindex="0">
        <p>Marks the concrete tool, vehicle, or medium used to carry out an action.</p>
        <ul class="viz-examples">
          <li>電車<strong>で</strong>行く — go by train (vehicle)</li>
          <li>日本語<strong>で</strong>書く — write in Japanese (medium)</li>
        </ul>
      </section>
      <section class="viz-pane" role="tabpanel" id="panel-2" aria-labelledby="tab-2" tabindex="0" hidden>
        <p>木<strong>で</strong>机を作る — make a desk out of wood (material).</p>
      </section>
      <section class="viz-pane" role="tabpanel" id="panel-3" aria-labelledby="tab-3" tabindex="0" hidden>
        <p>図書館<strong>で</strong>勉強する — study at the library (location).</p>
      </section>
    </div>
  </div>
</div>

<script>
  document.querySelectorAll('[role="tablist"]').forEach((rail) => {
    const tabs = [...rail.querySelectorAll('[role="tab"]')];
    function activate(next, moveFocus = false) {
      tabs.forEach((tab) => {
        const active = tab === next;
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
        const id = tab.getAttribute("aria-controls");
        const panel = id ? document.getElementById(id) : null;
        if (panel) panel.hidden = !active;
      });
      const mark = next.querySelector(".viz-visited");
      if (mark) mark.textContent = "Visited";
      if (moveFocus) next.focus();
    }
    tabs.forEach((tab) => tab.addEventListener("click", () => activate(tab)));
    rail.addEventListener("keydown", (e) => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const nextIndex = {
        ArrowDown: (i + 1) % tabs.length,
        ArrowUp: (i - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[e.key];
      if (nextIndex === undefined) return;
      e.preventDefault();
      activate(tabs[nextIndex], true);
    });
  });
</script>
```

## 4. Scannable Lists, Multi-Item Feedback & Card Typography

- **Scope**: a single rule or 1–2 sentence caption stays a plain `<p>`. Render **2+ examples or contrast points**—and any **3+ item enumeration, multi-part drill verdict, grouped passed/missed breakdown, or chain of inline code forms/IDs** (`M-001`..`M-006`)—as semantic `<ul>`/`<ol>` + `<li>` lists in HTML and concise grouped Markdown bullet lists in chat.
- **One item per `<li>` with breathing room**: give HTML lists visible markers (`padding-inline-start: 1.25rem`), `line-height: 1.6–1.7`, `0.35rem–0.5rem` between items (`li + li`), and `margin-top: 0.5rem` below any lead `<p>` inside padded cards (`0.875rem–1rem`). Use `<ol>` when step or question order matters and `<ul>` otherwise.
- **Never pack sentences or inline-code chains into one paragraph**:
  - Never join multiple examples onto one line with `/` (`電車で行く / 日本語で書く / 箸で食べる` blurs sentence boundaries and translation alignment); split each example into its own `<li>`.
  - Never pack multi-item verdicts, rationales, mistake IDs, and slips into a single dense paragraph of inline `<code>` chips—chip walls break eye scanning and wrap mid-token across lines.
- **Group by outcome**: in multi-part feedback, gather bare passes onto one summary bullet and give each distinct rationale, slip, or miss its own bullet with a short bold lead label.
- **Selective emphasis, never whole-block bold**: inside example sentences, bold (`<strong>`) only the contrasted particle, inflection, operator, or boundary keyword (`電車<strong>で</strong>行く`) and leave surrounding text at normal weight (`400`).
- **No table duplication**: chat bullets carry only the verdicts and enumerations chat itself owns—never an accompanying widget's full table or lecture ([interactive-visuals.md](./interactive-visuals.md)).

### Good vs Bad — Multi-Item Drill Feedback

- **Bad** (packing passed answers, rationale, mistake IDs, and a slip into one inline-code paragraph):
  > In Round 1, `入らない`, `見極めた／思い当たった`, `こよう／こさせる`, `持ってこられなかった`, and `やり直させられた` all passed on the first try, item ⑦ clearly explained class-2 `+た`, class-1 gemination, and `す` avoiding `×さされた` (no repeat of `M-001`, `M-003`, `M-005`, `M-006`), and item ⑥'s contraction rule also held except misreading `待つ (まつ → 待たされた)` as lookalike `持つ (もつ → 持たされた)`.

- **Good** (concise grouped Markdown bullets in chat):
  ```markdown
  Round 1 verdict:
  - **Passed unassisted**: ①–④ and ⑥a
  - **Sound rationale (⑦)**: distinguished class-2 direct `+た`, class-1 gemination, and `す` avoiding `×さされた`
  - **Kanji slip (⑥b)**: contraction rule held, but the prompt had `待つ` (`待たされた`), not lookalike `持つ` (`持たされた`)
  ```

- **Good** (semantic `<ul>` + `<li>` in HTML feedback cards; `<ol>` when ordered by step):
  ```html
  <ul class="viz-examples">
    <li><strong>Passed unassisted:</strong> ①–④ and ⑥a.</li>
    <li><strong>Sound rationale (⑦):</strong> distinguished class-2 direct <code>+た</code>, class-1 gemination, and <code>す</code> avoiding <code>×さされた</code>.</li>
    <li><strong>Kanji slip (⑥b):</strong> contraction rule held, but the prompt had <code>待つ → 待たされた</code>, not <code>持つ → 持たされた</code>.</li>
  </ul>
  ```

## 5. Dark & Light Theme Adaptation

Widgets must remain readable and balanced in **both** light and dark modes—whether Orca injects live theme tokens and `color-scheme`, or the learner opens `interactives/*.html` directly in a standalone browser:

- **Prefer semantic host tokens first**: style surfaces, text, borders, hover states, and series with `--background`, `--card`, `--muted`, `--foreground`, `--card-foreground`, `--muted-foreground`, `--border`, `--accent`, `--accent-foreground`, `--primary`, `--ring`, and `--chart-1`..`--chart-5`, paired with `light-dark(lightVal, darkVal)` standalone fallbacks. **Never redefine host tokens on `:root`**—doing so overrides Orca's live theme switching.
- **Tinted callouts & contrast columns with `color-mix`**: derive soft accent fills from an accent token via `color-mix(in srgb, var(--viz-accent) 14%, transparent)`. Never hardcode single-theme `rgba(255, 255, 255, 0.06)`, `rgba(0, 0, 0, 0.04)`, dark-brown, or pale-pastel callout backgrounds.
- **Custom `--viz-*` semantic colors & WCAG AA contrast**: declare `html { color-scheme: light dark; }`, never on `:root`. Orca injects `:root { color-scheme: light | dark; … }` live (and emulates the matching `prefers-color-scheme`), which outranks the `html` selector, while standalone browsers follow the OS. Define `--viz-*` colors with `light-dark(lightVal, darkVal)` so they follow that computed `color-scheme` in both cases, meeting WCAG AA in both themes (≥ `4.5:1` for text, ≥ `3:1` for icons, status dots, and active indicators): deep amber `#b45309` on light surfaces (never pale yellow `#facc15`/`#fde047`, ~1.5:1) and `#fbbf24` on dark.
- **Theme-following inline SVG**: bind SVG labels, axes, trajectories, and dividers to `currentColor`, `var(--foreground, …)`, `var(--muted-foreground, …)`, `var(--border, …)` (decorative lines only), or `var(--chart-1..5, …)` / `var(--viz-*)`—never hardcode `#fff`, `#000`, or `#111` in `fill` or `stroke`.

```css
html { color-scheme: light dark; }

:root {
  /* Custom --viz-* names only; never host tokens. All pairs >= 4.5:1 on card/accent surfaces. */
  --viz-done: light-dark(#15803d, #4ade80);
  --viz-pending: light-dark(#b45309, #fbbf24);
  --viz-accent: var(--chart-1, light-dark(#2563eb, #60a5fa));
}

.viz-callout {
  background: color-mix(in srgb, var(--viz-accent) 14%, transparent);
  border-inline-start: 3px solid var(--viz-accent);
}
```

```html
<svg viewBox="0 0 220 48" style="display: block; width: 100%; height: auto;" role="img" aria-label="Directional trajectory">
  <line x1="16" y1="24" x2="180" y2="24" stroke="var(--viz-accent)" stroke-width="2" />
  <circle cx="192" cy="24" r="6" fill="none" stroke="currentColor" stroke-width="2" />
  <text x="16" y="14" fill="currentColor" font-size="12">Path → Target</text>
</svg>
```

## 6. Direct Manipulation Controls

In multi-view explorers of ranges, trajectories, parameters, or substitutable words, let learners move the model itself ([interactive-visuals.md](./interactive-visuals.md) §2):

- **Range scrubber**: `<input type="range">` with a `<label>` and a live `<output for="…">` (announced as a status); update geometry and caption on `input`, and make the static HTML match the initial value.
- **In-sentence slot**: a real `<button type="button">` inside the sentence (never a bare `<span>`), with a resting signifier (dashed border + soft tint) so learners spot it before hovering, and an `aria-live` caption for the new meaning.
- **SVG hotspot**: `<g role="button" tabindex="0" aria-pressed="…" aria-label="…">` handling `click` plus `Enter`/`Space` (`e.preventDefault()` stops Space scrolling); dashed hit area at rest, solid when pressed (not color alone), and a focus cue. Static SVG `<text>` stays `pointer-events: none`.
- Use CSS classes for state-dependent SVG colors, and keep meaningful strokes ≥ `3:1` in both themes (`--muted-foreground`, not `--border`, for a track).

```html
<style>
  html { color-scheme: light dark; }
  .viz-dm {
    background: var(--background, light-dark(#fff, #09090b));
    color: var(--foreground, light-dark(#18181b, #fafafa));
    --viz-accent: var(--primary, light-dark(#2563eb, #60a5fa));
  }
  .viz-svg { display: block; width: 100%; height: auto; }
  .viz-svg text { fill: currentColor; font-size: 12px; pointer-events: none; }
  .viz-hotspot { cursor: pointer; }
  .viz-hit { fill: color-mix(in srgb, var(--viz-accent) 10%, transparent); stroke: var(--viz-accent); stroke-width: 1.5; stroke-dasharray: 4 3; }
  .viz-hotspot:hover .viz-hit { fill: color-mix(in srgb, var(--viz-accent) 20%, transparent); }
  .viz-hotspot[aria-pressed="true"] .viz-hit { stroke-dasharray: none; stroke-width: 2.5; }
  .viz-hotspot:focus-visible .viz-hit { stroke-width: 3.5; } /* where SVG outlines are not painted */
  .viz-walker { fill: var(--viz-accent); pointer-events: none; }
  .viz-track { stroke: var(--muted-foreground, light-dark(#71717a, #a1a1aa)); stroke-width: 1; }
  .viz-span { stroke: var(--viz-accent); stroke-width: 4; stroke-linecap: round; }
  .viz-slot {
    padding: 0.1rem 0.45rem;
    border: 1.5px dashed var(--viz-accent);
    border-radius: var(--radius, 0.375rem);
    background: color-mix(in srgb, var(--viz-accent) 12%, transparent);
    color: inherit;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .viz-slot:hover { border-style: solid; background: color-mix(in srgb, var(--viz-accent) 22%, transparent); }
  .viz-scrubber { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 0.625rem; align-items: center; }
  .viz-scrubber input { width: 100%; accent-color: var(--viz-accent); cursor: pointer; }
  .viz-dm :focus-visible { outline: 2px solid var(--ring, light-dark(#2563eb, #60a5fa)); outline-offset: 2px; }
</style>

<div class="viz-dm">
  <svg class="viz-svg" viewBox="0 0 360 60" role="group" aria-label="Walking and the park: origin vs path">
    <g class="viz-hotspot" role="button" tabindex="0" data-particle="から" aria-pressed="true" aria-label="Park as starting point (から)">
      <rect class="viz-hit" x="12" y="8" width="84" height="44" rx="6" />
      <text x="54" y="30" text-anchor="middle">Origin (から)</text>
    </g>
    <g class="viz-hotspot" role="button" tabindex="0" data-particle="を" aria-pressed="false" aria-label="Park as path walked through (を)">
      <rect class="viz-hit" x="124" y="8" width="220" height="44" rx="6" />
      <text x="234" y="30" text-anchor="middle">Path through (を)</text>
    </g>
    <circle class="viz-walker" id="viz-walker" cx="54" cy="44" r="5" />
  </svg>
  <p>
    公園<button type="button" class="viz-slot" id="viz-slot" data-particle="から" aria-describedby="viz-meaning">から</button>歩く —
    <span id="viz-meaning" aria-live="polite">walk from the park (starting point).</span>
  </p>

  <svg class="viz-svg" viewBox="0 0 360 16" aria-hidden="true">
    <line class="viz-track" x1="12" y1="8" x2="348" y2="8" />
    <line class="viz-span" id="viz-span" x1="12" y1="8" x2="138" y2="8" />
  </svg>
  <div class="viz-scrubber">
    <label for="viz-range">まで</label>
    <input id="viz-range" type="range" min="9" max="17" value="12" />
    <output id="viz-time" for="viz-range">9:00–12:00, the whole span</output>
  </div>
</div>

<script>
  const info = {
    "から": { x: 54, text: "walk from the park (starting point)." },
    "を": { x: 234, text: "walk through the park (path covered)." },
  };
  const order = Object.keys(info);
  const hotspots = [...document.querySelectorAll(".viz-hotspot")];
  const slot = document.getElementById("viz-slot");
  function setParticle(p) {
    hotspots.forEach((g) => g.setAttribute("aria-pressed", String(g.dataset.particle === p)));
    slot.dataset.particle = slot.textContent = p;
    document.getElementById("viz-walker").setAttribute("cx", info[p].x);
    document.getElementById("viz-meaning").textContent = info[p].text;
  }
  hotspots.forEach((g) => {
    g.addEventListener("click", () => setParticle(g.dataset.particle));
    g.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      setParticle(g.dataset.particle);
    });
  });
  slot.addEventListener("click", () =>
    setParticle(order[(order.indexOf(slot.dataset.particle) + 1) % order.length]));
  const range = document.getElementById("viz-range");
  range.addEventListener("input", () => {
    const h = Number(range.value);
    document.getElementById("viz-span").setAttribute("x2", 12 + ((h - 9) / 8) * 336);
    document.getElementById("viz-time").textContent = `9:00–${h}:00, the whole span`;
  });
</script>
```

## 7. Anki `type:`-Style Correction Diff

When correcting a learner's **already-submitted** sentence, translation, derivation, or code, show a two-row aligned diff instead of a full rewrite plus long error lists:

- **Post-submission only**: an Exploratory feedback visual built after the learner submits, never inside or in the same file as a Practice widget (Practice requires `¬EmbedsAnswer ∧ ¬LocalGrade`; [interactive-visuals.md](./interactive-visuals.md) §2, §4).
- **Wrap-safe alignment**: each `(draft, target)` pair is one `inline-flex` column (`flex-direction: column`) in a `flex-wrap: wrap` row, so lines wrap between whole pairs and never split them. Group adjacent unchanged words into short `.viz-col` columns, splitting longer unchanged spans at phrase or punctuation boundaries so a single column never grows wide enough to wrap onto multiple lines in narrow containers; use per-character columns in `var(--font-mono, ui-monospace, monospace)` for spelling, inflection, formulas, or code.
- **Not color alone (WCAG 1.4.1)**: wrong/extra → `<del>` (strikethrough); missing → dotted `—` placeholder above an `<ins>`; correction → `<ins>` (underline + `600` weight); match → plain text on a faint tint. The colors below reach ≥ `4.5:1` in both themes, even on a pressed column or note bar.
- **Show all reasons upfront + bidirectional highlight (§2, §6)**: never hide edit reasons inside a single click-to-reveal slot learners might miss. Render **every** edit's one-sentence explanation by default in `<ul class="viz-notes">`, pairing each numbered `<button type="button" class="viz-col" data-edit="1">` (`<span class="viz-num">①</span>` + an `aria-label` naming draft and target) with `<button type="button" class="viz-note-btn" data-edit="1" aria-pressed="…">`. Clicking **either** the diff column or the note row syncs `aria-pressed="true"` on both (dashed at rest → solid + tint when pressed, with edit ① pre-pressed in static HTML). Matched columns stay plain `<span>`s (`cursor: default`).
- **Full-width note bars**: give `.viz-note-btn` `width: 100%` so bordered/tinted note bars fill the card—never put `max-width: 72ch` on a bordered or tinted bar (which leaves a hollow gap on the right inside wide cards; keep `max-width: 72ch` for unboxed prose `<p>` only, §1).

```html
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html { color-scheme: light dark; }
  .viz-diff-card {
    width: 100%;
    padding: 0.875rem 1rem;
    border: 1px solid var(--border, light-dark(#e4e4e7, #27272a));
    border-radius: var(--radius, 0.5rem);
    background: var(--card, light-dark(#fff, #18181b));
    color: var(--card-foreground, light-dark(#18181b, #fafafa));
    --viz-ok: light-dark(#166534, #4ade80);
    --viz-del: light-dark(#991b1b, #fca5a5);
    --viz-ins: light-dark(#1d4ed8, #93c5fd);
    --viz-muted: var(--muted-foreground, light-dark(#52525b, #a1a1aa));
  }
  .viz-diff-legend { display: flex; flex-wrap: wrap; gap: 0.5rem; color: var(--viz-muted); font-size: 0.8125rem; }
  .viz-diff { display: flex; flex-wrap: wrap; gap: 0.625rem 0.25rem; align-items: flex-start; margin-top: 0.625rem; }
  .viz-col {
    display: inline-flex; flex-direction: column; max-width: 100%; padding: 0;
    border: 1.5px solid transparent; border-radius: var(--radius, 0.375rem);
    background: none; color: inherit; font: inherit; line-height: 1.5; text-align: start;
  }
  .viz-col > span {
    display: flex; align-items: center; gap: 0.25rem;
    min-height: 1.875rem; padding: 0.125rem 0.375rem; white-space: pre-wrap; overflow-wrap: anywhere;
  }
  .viz-col > span + span { border-top: 1px solid var(--border, light-dark(#e4e4e7, #27272a)); }
  button.viz-col { border-style: dashed; border-color: var(--viz-ins); cursor: pointer; }
  button.viz-col:hover, button.viz-col[aria-pressed="true"],
  .viz-note-btn:hover, .viz-note-btn[aria-pressed="true"] { background: color-mix(in srgb, var(--viz-ins) 10%, transparent); }
  button.viz-col[aria-pressed="true"], .viz-note-btn[aria-pressed="true"] { border-style: solid; }
  .viz-diff-card :focus-visible { outline: 2px solid var(--ring, light-dark(#2563eb, #60a5fa)); outline-offset: 2px; }
  .viz-diff-card :is(.viz-ok, del, ins, .viz-omit) { padding: 0 0.3rem; border-radius: 0.25rem; text-decoration-thickness: 1.5px; }
  .viz-ok { background: color-mix(in srgb, var(--viz-ok) 12%, transparent); }
  .viz-diff-card del { color: var(--viz-del); background: color-mix(in srgb, var(--viz-del) 14%, transparent); }
  .viz-diff-card ins { color: var(--viz-ins); background: color-mix(in srgb, var(--viz-ins) 14%, transparent); font-weight: 600; text-underline-offset: 2px; }
  .viz-omit { border: 1px dotted var(--viz-muted); color: var(--viz-muted); }
  .viz-num { color: var(--viz-ins); font-size: 0.75rem; font-weight: 700; flex-shrink: 0; }
  .viz-notes { display: flex; flex-direction: column; gap: 0.375rem; list-style: none; margin: 0.75rem 0 0; padding: 0; }
  .viz-note-btn {
    display: flex; align-items: baseline; gap: 0.5rem;
    width: 100%; margin: 0; padding: 0.5rem 0.75rem;
    border: 1px dashed var(--viz-ins); border-inline-start-width: 3px; border-radius: var(--radius, 0.375rem);
    background: none; color: inherit; font: inherit; font-size: 0.875rem; line-height: 1.55; text-align: start; cursor: pointer;
  }
</style>

<div class="viz-diff-card">
  <div class="viz-diff-legend">
    <span>Top: your draft · Bottom: natural form · click an edit or note to match</span>
    <span class="viz-ok">match</span><del>wrong / extra</del><span><span class="viz-omit">—</span> no text on this row</span><ins>correction</ins>
  </div>
  <div class="viz-diff" role="group" aria-label="Your draft aligned with the natural form">
    <span class="viz-col"><span>きのう</span><span><span class="viz-ok">きのう</span></span></span>
    <button type="button" class="viz-col" data-edit="1" aria-pressed="true"
      aria-label="Edit 1: draft has extra に; natural form omits it"><span><span class="viz-num">①</span><del>に</del></span><span><span class="viz-omit">—</span></span></button>
    <button type="button" class="viz-col" data-edit="2" aria-pressed="false"
      aria-label="Edit 2: draft 友達を; natural form 友達に"><span><span class="viz-num">②</span><del>友達を</del></span><span><ins>友達に</ins></span></button>
    <span class="viz-col"><span>もらった本を</span><span><span class="viz-ok">もらった本を</span></span></span>
    <button type="button" class="viz-col" data-edit="3" aria-pressed="false"
      aria-label="Edit 3: draft missing もう; natural form adds it"><span><span class="viz-num">③</span><span class="viz-omit">—</span></span><span><ins>もう</ins></span></button>
    <span class="viz-col"><span>読んだ。</span><span><span class="viz-ok">読んだ。</span></span></span>
  </div>
  <ul class="viz-notes" aria-label="Edit explanations">
    <li>
      <button type="button" class="viz-note-btn" data-edit="1" aria-pressed="true">
        <span class="viz-num">①</span><span><strong>Extra に:</strong> relative time nouns (きのう, 毎日) take no に, unlike clock or calendar points (三時に).</span>
      </button>
    </li>
    <li>
      <button type="button" class="viz-note-btn" data-edit="2" aria-pressed="false">
        <span class="viz-num">②</span><span><strong>友達を → 友達に:</strong> もらう marks the giver with に (or から); を marks the thing received (本を).</span>
      </button>
    </li>
    <li>
      <button type="button" class="viz-note-btn" data-edit="3" aria-pressed="false">
        <span class="viz-num">③</span><span><strong>Missing もう:</strong> もう読んだ means “already read”, not a neutral past action.</span>
      </button>
    </li>
  </ul>
</div>

<script>
  document.querySelectorAll(".viz-diff-card").forEach((card) => {
    const edits = [...card.querySelectorAll("[data-edit]")];
    const select = (id) =>
      edits.forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.edit === id)));
    edits.forEach((el) => el.addEventListener("click", () => select(el.dataset.edit)));
  });
</script>
```

## 8. Review Diagnostic Dashboard

When opening `study-review` (§1.5) or verifying Read Frog study history, show a compact dashboard instead of a Markdown bullet dump:

- **Visual-first, honest data**: an Exploratory visual ([interactive-visuals.md](./interactive-visuals.md) §2, §3) paired in chat with 2–4 sentences (key takeaway + readiness for Round 1), never repeating the table in prose. When Read Frog is unbound, offline, or has zero reviews, omit its KPIs, rating panel, and table rating columns, show available local evidence, and say so in one muted line—never invent counts. If no weak points are evidenced, say so and omit the drill order.
- **Fluid KPI strip (§1)**: `repeat(auto-fit, minmax(min(100%, 8.5rem), 1fr))` inside a `width: 100%` shell (no `100vh` or narrow `max-width`), with `tabular-nums` figures.
- **Rating bars beyond color (WCAG 1.4.1, §5)**: every `Again` / `Hard` / `Good` / `Easy` bar (decorative track `aria-hidden="true"`) carries its text label, count, and percentage. Scope `--viz-*` `light-dark(...)` colors to `.viz-diag` (≥ `4.5:1` text, ≥ `3:1` fills in both themes), never redefining host tokens on `:root`.
- **Narrow-safe table**: a full-width hairline `<table>` in an `overflow-x: auto` wrapper; the first column wraps (`overflow-wrap: anywhere`) with `·`-separated muted sub-notes (upstream hops, confusable pair, fat-card candidate), and counts align right.
- **Honest affordances (§2)**: KPI cards, bars, sub-notes, and the `<ol class="viz-plan">` drill order stay informational (`cursor: default`, no pill/chip/tab borders or hover fills; `ShowsProgressOrUpcoming(e) → ¬LooksClickable(e)`); add `<button type="button" aria-pressed="…">` filters only when wired for pointer + keyboard.

```html
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html { color-scheme: light dark; }
  .viz-diag {
    width: 100%; overflow-wrap: anywhere; font-variant-numeric: tabular-nums;
    --viz-muted: var(--muted-foreground, light-dark(#52525b, #a1a1aa));
    --viz-again: light-dark(#b91c1c, #f87171);
    --viz-hard: light-dark(#b45309, #fbbf24);
    --viz-good: light-dark(#15803d, #4ade80);
    --viz-easy: light-dark(#1d4ed8, #60a5fa);
  }
  .viz-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 8.5rem), 1fr)); gap: 0.625rem; }
  .viz-kpi, .viz-panel {
    padding: 0.75rem 0.875rem;
    border: 1px solid var(--border, light-dark(#e4e4e7, #27272a));
    border-radius: var(--radius, 0.625rem);
    background: var(--card, light-dark(#fff, #18181b));
    color: var(--card-foreground, light-dark(#18181b, #fafafa));
  }
  .viz-kpi-label { color: var(--viz-muted); font-size: 0.8125rem; }
  .viz-kpi-val { margin-top: 0.25rem; font-size: 1.625rem; font-weight: 700; line-height: 1.2; }
  .viz-sub { display: block; margin-top: 0.125rem; color: var(--viz-muted); font-size: 0.75rem; }
  .viz-panel { margin-top: 0.625rem; }
  .viz-sec-title { margin: 0 0 0.625rem; font-size: 0.875rem; font-weight: 600; }
  .viz-bars { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) auto auto; gap: 0.5rem 0.75rem; align-items: center; font-size: 0.875rem; }
  .viz-bar-track { height: 0.375rem; border-radius: 999px; background: color-mix(in srgb, var(--viz-muted) 20%, transparent); overflow: hidden; }
  .viz-bar-fill { height: 100%; border-radius: inherit; }
  .viz-num-cell { font-weight: 600; text-align: end; }
  .viz-pct-cell { color: var(--viz-muted); font-size: 0.8125rem; text-align: end; }
  .viz-table-wrap { margin-top: 0.75rem; overflow-x: auto; }
  .viz-table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
  .viz-table th, .viz-table td { padding: 0.5rem; border-bottom: 1px solid var(--border, light-dark(#e4e4e7, #27272a)); text-align: end; vertical-align: top; }
  .viz-table :is(th, td):first-child { min-width: 11rem; padding-inline-start: 0; text-align: start; overflow-wrap: anywhere; }
  .viz-table :is(th, td):last-child { padding-inline-end: 0; }
  .viz-table th { color: var(--viz-muted); font-size: 0.8125rem; font-weight: 600; white-space: nowrap; }
  .viz-again-txt { color: var(--viz-again); font-weight: 600; }
  .viz-hard-txt { color: var(--viz-hard); font-weight: 600; }
  .viz-plan { margin: 0.625rem 0 0; padding-inline-start: 1.25rem; color: var(--viz-muted); font-size: 0.8125rem; line-height: 1.65; }
  .viz-plan li + li { margin-top: 0.25rem; }
</style>

<div class="viz-diag">
  <div class="viz-kpis">
    <div class="viz-kpi"><div class="viz-kpi-label">Total Cards</div><div class="viz-kpi-val">81</div><div class="viz-sub">29 review · 1 learning · 0 due</div></div>
    <div class="viz-kpi"><div class="viz-kpi-label">Recent Reviews</div><div class="viz-kpi-val">43</div><div class="viz-sub">9 lapsed / hard signals</div></div>
    <div class="viz-kpi"><div class="viz-kpi-label">Active Mistakes</div><div class="viz-kpi-val">20</div><div class="viz-sub">4 upstream roots in graph.json</div></div>
  </div>

  <div class="viz-panel">
    <h2 class="viz-sec-title">Rating Distribution</h2>
    <div class="viz-bars">
      <span>Again</span><div class="viz-bar-track" aria-hidden="true"><div class="viz-bar-fill" style="width: 14.0%; background: var(--viz-again);"></div></div><span class="viz-num-cell">6</span><span class="viz-pct-cell">14.0%</span>
      <span>Hard</span><div class="viz-bar-track" aria-hidden="true"><div class="viz-bar-fill" style="width: 7.0%; background: var(--viz-hard);"></div></div><span class="viz-num-cell">3</span><span class="viz-pct-cell">7.0%</span>
      <span>Good</span><div class="viz-bar-track" aria-hidden="true"><div class="viz-bar-fill" style="width: 60.5%; background: var(--viz-good);"></div></div><span class="viz-num-cell">26</span><span class="viz-pct-cell">60.5%</span>
      <span>Easy</span><div class="viz-bar-track" aria-hidden="true"><div class="viz-bar-fill" style="width: 18.6%; background: var(--viz-easy);"></div></div><span class="viz-num-cell">8</span><span class="viz-pct-cell">18.6%</span>
    </div>
  </div>

  <div class="viz-table-wrap">
    <table class="viz-table">
      <thead>
        <tr><th scope="col">Weakness / Upstream Root</th><th scope="col">Again</th><th scope="col">Hard</th><th scope="col">Good</th><th scope="col">Easy</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>5-vowel verb stem &amp; sound change<span class="viz-sub">L01–L02 · upstream of passive/causative · fat-card candidate (L02)</span></td>
          <td class="viz-again-txt">4</td><td class="viz-hard-txt">1</td><td>7</td><td>2</td>
        </tr>
        <tr>
          <td>Agent vs state boundary (ている vs てある)<span class="viz-sub">L04–L05 · confused_with pair · 6 active mistakes</span></td>
          <td class="viz-again-txt">2</td><td class="viz-hard-txt">2</td><td>9</td><td>3</td>
        </tr>
        <tr>
          <td>Spatial path vs locus (を · で · に)<span class="viz-sub">L06–L08 · active mistake log · 0 recent lapses</span></td>
          <td>0</td><td>0</td><td>10</td><td>3</td>
        </tr>
      </tbody>
    </table>
  </div>

  <ol class="viz-plan" aria-label="Planned drill order">
    <li><strong>L01–L03</strong> stem &amp; voice — patch 5-vowel root before passive/causative contractions</li>
    <li><strong>L04–L05</strong> transitivity &amp; resultative state — contrast ている vs てある</li>
    <li><strong>L06–L08</strong> spatial path vs locus — isomorphic checks; review fat-card split after drills</li>
  </ol>
</div>
```

## 9. Interactive Card Review Session (Explicit Card-Rating Requests)

When the learner explicitly asks to review or rate Read Frog cards via MCP (`study-review` §4, `study-session` §4), render a self-rated **Card Review Session** ([interactive-visuals.md](./interactive-visuals.md) §2, §3) instead of refusing by policy or silently auto-grading from chat:

- **Real cards, safe markup & capability/quota check**: size the target set upfront (`get_study_stats` or requested scope) against the remaining daily MCP call quota—if the target queue or deck exceeds the remaining budget (`face-fetch calls + 1-call-per-card record_review`), state the quota limit in one chat line and direct bulk routine due queues to Read Frog's native review screen (offering a within-budget priority slice only when remaining quota after reads still covers `≥ 1` `record_review` call, ranking `cardId`s in 0 pagination loops via the `≤ 7d` cached `export_notebase` SQLite `cards` JOIN `notebase_rows` when available, and fetching rendered faces only if the user picks that slice). For an in-budget set (or chosen slice), populate rendered card faces from `list_cards` / `get_card` results (card ID, rendered front/back, state/lesson metadata—never fabricated prompts or IDs; `cards` in `export_notebase` SQLite holds FSRS scheduling state without rendered HTML faces; the IDs below are placeholders), and check whether `record_review` is exposed in this session's MCP tools (noting a missing tool or `study:write` scope in one chat line while still offering the recall widget). Render fetched faces and labels as inert text. Escape text and quoted attribute values for their HTML context (including the attribute delimiter) so `ExternalText` never runs script, and never place `<audio>` / `<video>` or scripted local-image pages inside an Orca inline visual ([interactive-visuals.md](./interactive-visuals.md) §1, §3).
- **Card audio, Read Frog media assets & canonical Layer 3 path**:
  - **Text-only language/pronunciation cards**: attach `§11` feature-detected (`"speechSynthesis" in window`) compact inline-`<svg>` `window.speechSynthesis` speaker buttons with an explicit BCP-47 `lang` (works on both Layer 1 and Layer 3; **omit completely** on non-audio subjects, and never put a masked answer in a front-side `data-say`).
  - **Cards with real Read Frog `audio` / `image` fields** (`list_cards` face contains `[audio]` or `[image: …]`): when `¬OneOff ∧ WorkspaceWritable` (`interactives/` and `interactives/assets/` are writable) and daily MCP quota permits, fetch `get_note` + `get_media({ id, includeInlineContent: false })`, download `ready` assets (`downloadUrl`) into `interactives/assets/`, and deliver directly via **Layer 3** ([interactive-visuals.md](./interactive-visuals.md) §3) at the fixed canonical path `interactives/<scope>-card-review.html`, updating it **in place** (never accumulate dated or `-r2`/`-r3` suffixed files in `interactives/`). When `OneOff ∨ ¬WorkspaceWritable` (e.g., only scratch/preview is writable, so Layer 3 cannot be delivered) or quota cannot fetch the media, direct cards that depend on real `audio` / `image` media to Read Frog's native review screen instead of rendering broken `[audio]` / `[image: …]` placeholders. When a card's front carries an `audio` or `image` cloze (`clozes` matching that card's `cN` group), **never expose the occluded audio `range` (`startMs`..`endMs`), masked image `region` (`x, y, width, height`), or answer text before Reveal Answer**—cover an image cloze's normalized `region` with an opaque mask box and gate/mute audio across `[startMs / 1000, endMs / 1000]` (or withhold unmasked playback) until **Reveal Answer** unmasks the full asset.
- **Fluid shell & dark/light parity (§1, §5)**: `html { color-scheme: light dark; }`, `.viz-review { width: 100%; }` (no `100vh` or narrow `max-width`), and `--viz-again` / `--viz-hard` / `--viz-good` / `--viz-easy` scoped to `.viz-review` with `light-dark(...)` pairs meeting WCAG AA (`≥ 4.5:1` text contrast in both themes), never redefining host tokens on `:root`.
- **Front-first recall, keyboard flow & honest affordances (§2)**:
  - Keep card position, deck/state metadata (`Card 1 / 2 · new · L05`), and the rated tally (`0 / 2 rated`) as plain muted `<span>` text (`cursor: default`, no pill/chip borders or hover fills). Hide `Prev` / `Next` when the active view has a single card; for 2+ cards, wrap indices (`(i ± 1 + n) % n`) so `Prev` and `Next` are always live without `<button disabled>`.
  - Keep `.viz-back-wrap` (the card's back/rubric **and** its `Again` / `Hard` / `Good` / `Easy` buttons) `hidden` in static HTML until the learner clicks **Reveal Answer** (or presses `Space` / `Enter` when focus is not on `Prev` / `Next` / `Copy` / `Redo` / speaker buttons or an input/`TEXTAREA`/`<audio>` control; support `ArrowLeft` / `ArrowRight` to switch cards), so active recall happens on the card face first and every visible button responds to pointer and keyboard (`LooksClickable(e) → RespondsToClick(e)`).
- **Self-rating beyond color alone (WCAG 1.4.1) & visible-tab `durationMs` timing**:
  - Label the four choices `1 · Again`, `2 · Hard`, `3 · Good`, `4 · Easy` (supporting keys `1`–`4` once revealed), start every card with `aria-pressed="false"` (`¬PreselectedRating`, even after earlier chat practice), move focus to the next card's **Reveal Answer** after auto-advancing, and mark the chosen rating with a solid border, soft `color-mix` tint, and `font-weight: 700` (clicking the active rating again clears it back to `skip`).
  - Track the current card's visible-tab elapsed milliseconds: accumulate time **only** while `!document.hidden`, pausing and resuming on `visibilitychange`; reset the active card's timer when navigating away from it unrated; when a first-round rating is **first** selected on a card, clamp and store `Math.min(180000, Math.max(0, Math.round(elapsedMs)))` alongside that card's rating, and clear it if the learner toggles the rating off.
- **Optional in-page `Redo Again/Hard` drill (isolated from first-round FSRS ratings)**: once at least one card is rated `again` or `hard` in the first round, an optional **Redo Again/Hard** toggle may re-drill only those `again` / `hard` cards locally front-first. Clicks inside this second-round drill **never overwrite** the first-round `ratings` map or its `durationMs` (if exported, list them separately under `[Drill round — local practice only, not for record_review]`, and the agent **never** calls `record_review` a second time for them).
- **Copy Ratings for Agent & `record_review` arguments**: use the clipboard + `execCommand("copy")` + visible `<textarea>` fallback ([interactive-visuals.md](./interactive-visuals.md) §2) to serialize `[Read Frog Review Ratings]` as `- <cardId>: <rating> | durationMs=<ms>` (or `- <cardId>: skip` if unrated) for explicit chat confirmation. When submitting confirmed first-round ratings via `record_review`, pass the confirmed `durationMs` (`0..180000` integer) and any known local IANA `timezone`, and **never** invent or pass a random UUID as `id` (`id` is an existing server-state-derived review ID; omit `id` whenever no server-state-derived ID is known).

```html
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html { color-scheme: light dark; }
  .viz-review {
    width: 100%; overflow-wrap: anywhere; font-variant-numeric: tabular-nums;
    --viz-muted: var(--muted-foreground, light-dark(#52525b, #a1a1aa));
    --viz-again: light-dark(#b91c1c, #f87171);
    --viz-hard: light-dark(#92400e, #fbbf24);
    --viz-good: light-dark(#166534, #4ade80);
    --viz-easy: light-dark(#1d4ed8, #93c5fd);
  }
  .viz-rev-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.5rem; margin-bottom: 0.625rem; }
  .viz-rev-meta { color: var(--viz-muted); font-size: 0.8125rem; cursor: default; }
  .viz-rev-nav, .viz-rev-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
  .viz-fcard {
    padding: 1rem;
    border: 1px solid var(--border, light-dark(#e4e4e7, #27272a));
    border-radius: var(--radius, 0.625rem);
    background: var(--card, light-dark(#fff, #18181b));
    color: var(--card-foreground, light-dark(#18181b, #fafafa));
  }
  .viz-side-label { color: var(--viz-muted); font-size: 0.75rem; cursor: default; }
  .viz-front { margin: 0.25rem 0 0.875rem; font-size: 1.0625rem; line-height: 1.65; white-space: pre-wrap; }
  .viz-back-wrap { margin-top: 0.875rem; padding-top: 0.875rem; border-top: 1px solid var(--border, light-dark(#e4e4e7, #27272a)); }
  .viz-back { margin: 0.25rem 0 0; font-size: 1rem; font-weight: 600; line-height: 1.65; white-space: pre-wrap; }
  .viz-rubric {
    margin: 0.625rem 0 0; padding: 0.5rem 0.75rem; max-width: 72ch;
    border-inline-start: 3px solid var(--primary, light-dark(#2563eb, #60a5fa));
    border-radius: 0.25rem;
    background: color-mix(in srgb, var(--primary, light-dark(#2563eb, #60a5fa)) 10%, transparent);
    font-size: 0.875rem; line-height: 1.55;
  }
  .viz-btn {
    padding: 0.45rem 0.75rem;
    border: 1px solid var(--border, light-dark(#d4d4d8, #3f3f46));
    border-radius: var(--radius, 0.375rem);
    background: var(--secondary, light-dark(#f4f4f5, #27272a));
    color: var(--secondary-foreground, light-dark(#18181b, #fafafa));
    font: inherit; font-size: 0.875rem; cursor: pointer;
  }
  .viz-btn:hover { background: var(--accent, light-dark(#e4e4e7, #3f3f46)); color: var(--accent-foreground, light-dark(#18181b, #fafafa)); }
  .viz-speak:not([hidden]) {
    display: inline-flex; align-items: center; justify-content: center; vertical-align: middle;
    width: 1.5rem; height: 1.5rem; margin-inline-start: 0.25rem; padding: 0;
    border: 1px solid var(--border, light-dark(#e4e4e7, #27272a)); border-radius: var(--radius, 0.375rem);
    background: transparent; color: var(--viz-muted); cursor: pointer;
  }
  .viz-speak:hover { background: var(--accent, light-dark(#f4f4f5, #27272a)); color: var(--accent-foreground, light-dark(#18181b, #fafafa)); }
  .viz-rate-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 7rem), 1fr)); gap: 0.5rem; margin-top: 0.875rem; }
  .viz-rate-btn {
    padding: 0.5rem 0.625rem;
    border: 1.5px dashed var(--rate-c); border-radius: var(--radius, 0.375rem);
    background: transparent; color: var(--rate-c);
    font: inherit; font-size: 0.875rem; font-weight: 500; text-align: center; cursor: pointer;
  }
  .viz-rate-btn[data-rating="again"] { --rate-c: var(--viz-again); }
  .viz-rate-btn[data-rating="hard"] { --rate-c: var(--viz-hard); }
  .viz-rate-btn[data-rating="good"] { --rate-c: var(--viz-good); }
  .viz-rate-btn[data-rating="easy"] { --rate-c: var(--viz-easy); }
  .viz-rate-btn:hover { background: color-mix(in srgb, var(--rate-c) 10%, transparent); }
  .viz-rate-btn[aria-pressed="true"] {
    border-style: solid; border-width: 2px; font-weight: 700;
    background: color-mix(in srgb, var(--rate-c) 14%, transparent);
  }
  .viz-rev-actions { margin-top: 0.75rem; }
  .viz-review textarea {
    width: 100%; margin-top: 0.5rem; padding: 0.5rem;
    border: 1px solid var(--border, light-dark(#d4d4d8, #3f3f46)); border-radius: var(--radius, 0.375rem);
    background: var(--card, light-dark(#fff, #18181b)); color: inherit; font-family: var(--font-mono, ui-monospace, monospace); font-size: 0.8125rem;
  }
  .viz-review :focus-visible { outline: 2px solid var(--ring, light-dark(#2563eb, #60a5fa)); outline-offset: 2px; }
</style>

<div class="viz-review" id="rf-review">
  <div class="viz-rev-bar">
    <span class="viz-rev-meta" id="rev-pos" aria-live="polite">Card 1 / 2 · new · L05</span>
    <div class="viz-rev-nav">
      <span class="viz-rev-meta" id="rev-tally" aria-live="polite">0 / 2 rated</span>
      <button type="button" class="viz-btn" id="rev-prev">Prev</button>
      <button type="button" class="viz-btn" id="rev-next">Next</button>
    </div>
  </div>

  <article class="viz-fcard" data-card-id="0195f3c0-0001-7000-8000-abcdef012345" data-meta="new · L05">
    <div class="viz-side-label">Front</div>
    <p class="viz-front">In Japanese, when describing a window left open on purpose with an implied agent (窓が___), which resultative form contrasts with autonomous 開いている?</p>
    <button type="button" class="viz-btn viz-reveal-btn">Reveal Answer</button>
    <div class="viz-back-wrap" hidden>
      <div class="viz-side-label">Back</div>
      <p class="viz-back" tabindex="-1">開けてある（他動詞「開ける」＋てある）<button type="button" class="viz-speak" data-say="窓が開けてある" data-lang="ja-JP" aria-label="Listen: 窓が開けてある" hidden><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg></button></p>
      <p class="viz-rubric">判分要点：答出「開けてある」（他動詞＋てある，表人为结果存续）即可。</p>
      <div class="viz-rate-grid" role="group" aria-label="Choose your FSRS rating">
        <button type="button" class="viz-rate-btn" data-rating="again" aria-pressed="false">1 · Again</button>
        <button type="button" class="viz-rate-btn" data-rating="hard" aria-pressed="false">2 · Hard</button>
        <button type="button" class="viz-rate-btn" data-rating="good" aria-pressed="false">3 · Good</button>
        <button type="button" class="viz-rate-btn" data-rating="easy" aria-pressed="false">4 · Easy</button>
      </div>
    </div>
  </article>

  <article class="viz-fcard" data-card-id="0195f3c0-0002-7000-8000-abcdef012345" data-meta="new · L05" hidden>
    <div class="viz-side-label">Front</div>
    <p class="viz-front">What is the contracted causative-passive past form of 待つ (まつ), and why does す-ending 話す not contract the same way?</p>
    <button type="button" class="viz-btn viz-reveal-btn">Reveal Answer</button>
    <div class="viz-back-wrap" hidden>
      <div class="viz-side-label">Back</div>
      <p class="viz-back" tabindex="-1">待たされた；話す stays 話させられた（avoiding ×話さされた）<button type="button" class="viz-speak" data-say="待たされた、話させられた" data-lang="ja-JP" aria-label="Listen: 待たされた、話させられた" hidden><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg></button></p>
      <p class="viz-rubric">判分要点：答出「待たされた」且说明 す 词尾不缩略为 ×さされた（保持 話させられた）。</p>
      <div class="viz-rate-grid" role="group" aria-label="Choose your FSRS rating">
        <button type="button" class="viz-rate-btn" data-rating="again" aria-pressed="false">1 · Again</button>
        <button type="button" class="viz-rate-btn" data-rating="hard" aria-pressed="false">2 · Hard</button>
        <button type="button" class="viz-rate-btn" data-rating="good" aria-pressed="false">3 · Good</button>
        <button type="button" class="viz-rate-btn" data-rating="easy" aria-pressed="false">4 · Easy</button>
      </div>
    </div>
  </article>

  <div class="viz-rev-actions">
    <button type="button" class="viz-btn" id="rev-copy">Copy Ratings for Agent</button>
    <button type="button" class="viz-btn" id="rev-drill" hidden>Redo Again/Hard</button>
    <span class="viz-rev-meta" id="rev-status" aria-live="polite"></span>
  </div>
  <textarea id="rev-payload" aria-label="Ratings to copy into chat" readonly hidden rows="4"></textarea>
</div>

<script>
  (() => {
    const root = document.getElementById("rf-review");
    const allCards = [...root.querySelectorAll(".viz-fcard")];
    const prevBtn = document.getElementById("rev-prev");
    const nextBtn = document.getElementById("rev-next");
    const drillBtn = document.getElementById("rev-drill");
    const ratings = new Map();      // cardId -> { rating, durationMs } (first-round FSRS)
    const drillRatings = new Map(); // cardId -> rating (local consolidation only)
    let deck = allCards;
    let inDrill = false;
    let idx = 0;
    let elapsedMs = 0;
    let visAt = document.hidden ? null : performance.now();

    function resetTimer() {
      elapsedMs = 0;
      visAt = document.hidden ? null : performance.now();
    }
    function readDurationMs() {
      const live = visAt === null ? 0 : performance.now() - visAt;
      return Math.min(180000, Math.max(0, Math.round(elapsedMs + live)));
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (visAt !== null) {
          elapsedMs += performance.now() - visAt;
          visAt = null;
        }
      } else if (visAt === null) {
        visAt = performance.now();
      }
    });

    function weakCards() {
      return allCards.filter((c) => {
        const r = ratings.get(c.dataset.cardId)?.rating;
        return r === "again" || r === "hard";
      });
    }
    function syncHeader() {
      const card = deck[idx];
      const meta = card.dataset.meta ? ` · ${card.dataset.meta}` : "";
      const prefix = inDrill ? "Drill (local only) " : "Card ";
      document.getElementById("rev-pos").textContent =
        `${prefix}${idx + 1} / ${deck.length}${meta}`;
      document.getElementById("rev-tally").textContent = inDrill
        ? `${drillRatings.size} / ${deck.length} redone · ${ratings.size} / ${allCards.length} rated`
        : `${ratings.size} / ${allCards.length} rated`;
      if (prevBtn && nextBtn) prevBtn.hidden = nextBtn.hidden = deck.length <= 1;
      const weak = weakCards().length;
      drillBtn.hidden = !inDrill && weak === 0;
      drillBtn.textContent = inDrill ? "Back to Full Set" : `Redo Again/Hard (${weak})`;
    }
    function showCard(next, moveFocus = false) {
      const nextIdx = (next + deck.length) % deck.length;
      if (nextIdx !== idx) resetTimer();
      idx = nextIdx;
      allCards.forEach((c) => { c.hidden = c !== deck[idx]; });
      syncHeader();
      if (moveFocus) {
        const card = deck[idx];
        const target = card.querySelector(".viz-back-wrap").hidden
          ? card.querySelector(".viz-reveal-btn")
          : card.querySelector(".viz-rate-btn");
        target?.focus({ preventScroll: true });
      }
    }
    function reveal(card) {
      const wrap = card.querySelector(".viz-back-wrap");
      const btn = card.querySelector(".viz-reveal-btn");
      if (!wrap.hidden) return;
      wrap.hidden = false;
      btn.hidden = true;
      wrap.querySelector(".viz-back").focus({ preventScroll: true });
    }
    function setRating(card, choice) {
      document.getElementById("rev-payload").hidden = true;
      document.getElementById("rev-status").textContent = "";
      const id = card.dataset.cardId;
      let next = null;
      if (inDrill) {
        next = drillRatings.get(id) === choice ? null : choice;
        if (next) drillRatings.set(id, next); else drillRatings.delete(id);
      } else {
        const prev = ratings.get(id);
        next = prev?.rating === choice ? null : choice;
        if (next) {
          ratings.set(id, { rating: next, durationMs: prev ? prev.durationMs : readDurationMs() });
        } else {
          ratings.delete(id);
          resetTimer();
        }
      }
      card.querySelectorAll(".viz-rate-btn").forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.rating === next)));
      syncHeader();
      if (next) {
        const store = inDrill ? drillRatings : ratings;
        const unrated = deck.findIndex((c, i) => i > idx && !store.has(c.dataset.cardId));
        if (unrated >= 0) showCard(unrated, true);
      }
    }
    drillBtn.addEventListener("click", () => {
      if (!inDrill) {
        const subset = weakCards();
        if (!subset.length) return;
        inDrill = true;
        deck = subset;
        drillRatings.clear();
        deck.forEach((c) => {
          c.querySelector(".viz-back-wrap").hidden = true;
          c.querySelector(".viz-reveal-btn").hidden = false;
          c.querySelectorAll(".viz-rate-btn").forEach((b) => b.setAttribute("aria-pressed", "false"));
        });
      } else {
        inDrill = false;
        deck = allCards;
        allCards.forEach((c) => {
          const saved = ratings.get(c.dataset.cardId)?.rating || null;
          c.querySelector(".viz-back-wrap").hidden = !saved;
          c.querySelector(".viz-reveal-btn").hidden = Boolean(saved);
          c.querySelectorAll(".viz-rate-btn").forEach((b) =>
            b.setAttribute("aria-pressed", String(b.dataset.rating === saved)));
        });
      }
      idx = 0;
      resetTimer();
      allCards.forEach((c) => { c.hidden = c !== deck[0]; });
      syncHeader();
      const first = deck[0];
      (first.querySelector(".viz-back-wrap").hidden
        ? first.querySelector(".viz-reveal-btn")
        : first.querySelector(".viz-rate-btn"))?.focus({ preventScroll: true });
    });

    allCards.forEach((card) => {
      card.querySelector(".viz-reveal-btn").addEventListener("click", () => reveal(card));
      card.querySelectorAll(".viz-rate-btn").forEach((btn) =>
        btn.addEventListener("click", () => setRating(card, btn.dataset.rating)));
    });
    prevBtn?.addEventListener("click", () => showCard(idx - 1));
    nextBtn?.addEventListener("click", () => showCard(idx + 1));
    document.addEventListener("keydown", (e) => {
      if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      const active = document.activeElement;
      if (active && active !== document.body && active !== document.documentElement && !root.contains(active)) return;
      const t = e.target;
      if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|AUDIO|VIDEO)$/.test(t.tagName))) return;
      const card = deck[idx];
      if (!card) return;
      const wrap = card.querySelector(".viz-back-wrap");
      const onOtherControl = t instanceof Element && t.closest("button:not(.viz-reveal-btn), a[href], summary, audio, video");
      if (wrap.hidden && !onOtherControl && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        reveal(card);
        return;
      }
      if (deck.length > 1 && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        e.preventDefault();
        showCard(idx + (e.key === "ArrowRight" ? 1 : -1), true);
        return;
      }
      const keyMap = { "1": "again", "2": "hard", "3": "good", "4": "easy" };
      if (!wrap.hidden && keyMap[e.key]) {
        e.preventDefault();
        setRating(card, keyMap[e.key]);
      }
    });

    /* Language/pronunciation cards only (§11); omit .viz-speak on math/CS/non-audio subjects. */
    if ("speechSynthesis" in window) {
      root.querySelectorAll(".viz-speak").forEach((btn) => {
        btn.hidden = false;
        btn.addEventListener("click", () => {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(btn.dataset.say);
          u.lang = btn.dataset.lang;
          window.speechSynthesis.speak(u);
        });
      });
    }

    function copySync(box) {
      box.hidden = false;
      box.focus({ preventScroll: true });
      box.select();
      box.setSelectionRange(0, box.value.length);
      try { return document.execCommand("copy"); } catch { return false; }
    }
    const copyBtn = document.getElementById("rev-copy");
    copyBtn.addEventListener("click", async () => {
      const box = document.getElementById("rev-payload");
      const lines = [
        "[Read Frog Review Ratings]",
        ...allCards.map((c) => {
          const id = c.dataset.cardId;
          const entry = ratings.get(id);
          return entry
            ? `- ${id}: ${entry.rating} | durationMs=${entry.durationMs}`
            : `- ${id}: skip`;
        }),
      ];
      if (drillRatings.size > 0) {
        lines.push(
          "",
          "[Drill round — local practice only, not for record_review]",
          ...[...drillRatings.entries()].map(([id, r]) => `- ${id}: ${r}`),
        );
      }
      box.value = lines.join("\n");
      let copied = false;
      try { await navigator.clipboard.writeText(box.value); copied = true; } catch {}
      if (!copied) copied = copySync(box);
      box.hidden = copied;
      if (copied) copyBtn.focus({ preventScroll: true });
      document.getElementById("rev-status").textContent = copied
        ? `Copied (${ratings.size}/${allCards.length} rated). Paste into chat to confirm.`
        : "Copy the ratings below into chat to confirm.";
    });
    syncHeader();
  })();
</script>
```

### Good vs Bad — Explicit Card Rating Requests

- **Bad**: refusing *"可以帮我用rf的mcp进行评分一下"* by policy; pulling a large due deck without stating the MCP quota cap upfront; rating cards from earlier chat answers or calling `record_review` before the learner saw and rated each card; overwriting first-round ratings during a local `Redo Again/Hard` round or calling `record_review` on drill-round lines; passing a fabricated random UUID to `record_review.id`; leaking a front-side audio/image cloze before **Reveal Answer**; or piling up dated / `-r2` / `-r3` copies in `interactives/`.
- **Good**: check quota & target size (`get_study_stats` / targeted slice) → fetch real cards & check `record_review` is exposed → deliver `<scope>-card-review-<4hex>.html` (or Layer 3 canonical `interactives/<scope>-card-review.html` updated in place when cards carry downloaded Read Frog `audio` / `image` assets in `interactives/assets/`) → learner reveals (`Space`/`Enter`), rates (`1`–`4` with visible-tab `durationMs`), optionally runs local-only `Redo Again/Hard`, and pastes `[Read Frog Review Ratings]` → one `record_review` per confirmed first-round card (passing `durationMs` and known `timezone`, omitting `id` unless state-derived) → grouped results (§4) and a note that `undo_review` can revert a rating.

## 10. Layer 3 AI Raster Scene Overlay (On-Image Cards, Occlusion & Optional Audio)

Deliver Exploratory overlays on a verified zero-text AI raster scene as **Layer 3 browser-opened HTML** (`interactives/<scope>-<slug>.html` referencing `assets/<scope>-<slug>.webp`; never render AI raster scene HTML in Orca Layer 1 chat, where local images strip `<script>`—[interactive-visuals.md](./interactive-visuals.md) §1, §3):

- **On-image cards & connectors**: uncropped full-width `<img src="assets/…">` in a `position: relative` stage, subtle dual-halo `<svg>` connectors (`vector-effect="non-scaling-stroke"`) + anchor dots, and compact opaque `.viz-card` blocks (**target term + optional reading + short gloss**) in low-detail pockets clear of faces and focal targets.
- **Occlusion self-test & subject-gated audio**: a toolbar `<input type="checkbox" class="viz-occlude">` masks cards into `? ①`–`? ④` (hiding `.viz-term` and its `aria-label` until revealed; `<label class="viz-mask">` and `<button class="viz-speak">` stay siblings, never nested). Add `§11` audio controls **only** for language/pronunciation/listening goals—**omit `.viz-speak` buttons and TTS `<script>` completely** on non-audio subjects (math, CS, physics, pure anatomy/geography)—and keep only optional longer notes in one collapsed `<details>` below.

```html
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html { color-scheme: light dark; }
  .viz-scene { width: 100%; color: var(--foreground, light-dark(#18181b, #fafafa)); --viz-c: var(--primary, light-dark(#2563eb, #60a5fa)); }
  .viz-bar { display: flex; justify-content: flex-end; margin-bottom: 0.5rem; font-size: 0.8125rem; }
  .viz-toggle { display: inline-flex; align-items: center; gap: 0.375rem; cursor: pointer; user-select: none; }
  .viz-stage { position: relative; width: 100%; }
  .viz-stage img { display: block; width: 100%; height: auto; border-radius: var(--radius, 0.5rem); }
  .viz-lines { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .viz-halo { stroke: var(--card, light-dark(#fff, #18181b)); stroke-width: 3.5; vector-effect: non-scaling-stroke; }
  .viz-line { stroke: var(--foreground, light-dark(#18181b, #fafafa)); stroke-width: 1.5; vector-effect: non-scaling-stroke; }
  .viz-dot { position: absolute; width: 0.5rem; height: 0.5rem; transform: translate(-50%, -50%); border-radius: 999px; background: var(--foreground, light-dark(#18181b, #fafafa)); box-shadow: 0 0 0 2px var(--card, light-dark(#fff, #18181b)); pointer-events: none; }
  .viz-card { position: absolute; transform: translate(-50%, -50%); max-width: min(12rem, 45%); padding: 0.25rem 0.5rem; border-radius: 0.375rem; background: var(--card, light-dark(#fff, #18181b)); color: var(--card-foreground, light-dark(#18181b, #fafafa)); border: 1.5px solid var(--foreground, light-dark(#18181b, #fafafa)); box-shadow: 0 0 0 1.5px var(--card, light-dark(#fff, #18181b)); font-size: 0.8125rem; line-height: 1.35; cursor: default; }
  .viz-card small { display: block; color: var(--muted-foreground, light-dark(#52525b, #a1a1aa)); font-size: 0.75rem; }
  .viz-mask, .viz-peek, .viz-rehide { display: none; }
  .viz-scene:has(.viz-occlude:checked) .viz-card { border-style: dashed; border-color: var(--viz-c); }
  .viz-scene:has(.viz-occlude:checked) .viz-mask { display: inline-flex; align-items: center; cursor: pointer; font-weight: 700; color: var(--viz-c); }
  .viz-scene:has(.viz-occlude:checked) .viz-peek { display: block; position: absolute; width: 1px; height: 1px; opacity: 0; margin: 0; }
  .viz-scene:has(.viz-occlude:checked) .viz-card:not(:has(.viz-peek:checked)) .viz-term { display: none; }
  .viz-scene:has(.viz-occlude:checked) .viz-card:has(.viz-peek:checked) { border-style: solid; }
  .viz-scene:has(.viz-occlude:checked) .viz-card:has(.viz-peek:checked) .viz-q { display: none; }
  .viz-scene:has(.viz-occlude:checked) .viz-card:has(.viz-peek:checked) .viz-rehide { display: inline; float: inline-end; margin-inline-start: 0.25rem; font-size: 0.75rem; color: var(--muted-foreground, light-dark(#52525b, #a1a1aa)); }
  .viz-speak:not([hidden]) { display: inline-flex; align-items: center; justify-content: center; vertical-align: middle; width: 1.375rem; height: 1.375rem; margin-inline-start: 0.2rem; padding: 0; border: 1px solid var(--border, light-dark(#e4e4e7, #27272a)); border-radius: 0.25rem; background: transparent; color: var(--muted-foreground, light-dark(#52525b, #a1a1aa)); cursor: pointer; }
  .viz-speak:hover { background: var(--accent, light-dark(#f4f4f5, #27272a)); color: var(--accent-foreground, light-dark(#18181b, #fafafa)); }
  .viz-card:has(.viz-peek:focus-visible), .viz-toggle:has(:focus-visible), .viz-speak:focus-visible, .viz-more summary:focus-visible { outline: 2px solid var(--ring, light-dark(#2563eb, #60a5fa)); outline-offset: 2px; border-radius: 0.25rem; }
  .viz-more { margin-top: 0.625rem; padding: 0.5rem 0.75rem; border: 1px solid var(--border, light-dark(#e4e4e7, #27272a)); border-radius: var(--radius, 0.375rem); background: var(--card, light-dark(#fff, #18181b)); color: var(--card-foreground, light-dark(#18181b, #fafafa)); font-size: 0.875rem; }
  .viz-more summary { cursor: pointer; font-weight: 600; }
  .viz-more p { margin: 0.375rem 0 0; max-width: 72ch; line-height: 1.6; }
</style>
<div class="viz-scene">
  <div class="viz-bar"><label class="viz-toggle"><input type="checkbox" class="viz-occlude" /> Self-test labels (click <code>?</code> cards to reveal)</label></div>
  <div class="viz-stage">
    <img src="assets/L04-station.webp" alt="Station platform with a stopped train and a ticket gate in the background" />
    <svg class="viz-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <line class="viz-halo" x1="24" y1="22" x2="34" y2="62" /><line class="viz-line" x1="24" y1="22" x2="34" y2="62" />
      <line class="viz-halo" x1="78" y1="18" x2="74" y2="40" /><line class="viz-line" x1="78" y1="18" x2="74" y2="40" />
    </svg>
    <span class="viz-dot" style="left: 34%; top: 62%;" aria-hidden="true"></span>
    <span class="viz-dot" style="left: 74%; top: 40%;" aria-hidden="true"></span>
    <div class="viz-card" style="left: 24%; top: 22%;"><label class="viz-mask"><input type="checkbox" class="viz-peek" aria-label="Toggle label 1" /><span class="viz-q">? ①</span><span class="viz-rehide" title="Hide">↺</span></label><div class="viz-term"><strong>① ホーム</strong> (ほーむ)<button type="button" class="viz-speak" data-say="ホーム" data-lang="ja-JP" aria-label="Listen: ホーム" hidden><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg></button><small>platform · contact locus (に)</small></div></div>
    <div class="viz-card" style="left: 78%; top: 18%;"><label class="viz-mask"><input type="checkbox" class="viz-peek" aria-label="Toggle label 2" /><span class="viz-q">? ②</span><span class="viz-rehide" title="Hide">↺</span></label><div class="viz-term"><strong>② 改札</strong> (かいさつ)<button type="button" class="viz-speak" data-say="改札" data-lang="ja-JP" aria-label="Listen: 改札" hidden><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg></button><small>ticket gate · direction (へ)</small></div></div>
  </div>
  <details class="viz-more"><summary>Examples &amp; grammar notes</summary><p>ホーム<strong>に</strong>電車が止まっている <button type="button" class="viz-speak" data-say="ホームに電車が止まっている" data-lang="ja-JP" aria-label="Listen: ホームに電車が止まっている" hidden><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg></button> vs 改札<strong>へ</strong>歩く <button type="button" class="viz-speak" data-say="改札へ歩く" data-lang="ja-JP" aria-label="Listen: 改札へ歩く" hidden><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg></button></p></details>
</div>
<script>
  document.querySelector(".viz-occlude")?.addEventListener("change", (e) => {
    if (!e.target.checked) document.querySelectorAll(".viz-peek").forEach((c) => { c.checked = false; });
  });
  if ("speechSynthesis" in window) {
    document.querySelectorAll(".viz-speak").forEach((btn) => {
      btn.hidden = false; if (!btn.dataset.say || btn.dataset.ttsBound) return; btn.dataset.ttsBound = "1"; // bind once
      btn.addEventListener("click", () => {
        if (window.vizSpeak) return window.vizSpeak(btn.dataset.say, btn.dataset.lang); // ranked voice, context-reading.md §3
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(btn.dataset.say); u.lang = btn.dataset.lang;
        window.speechSynthesis.speak(u);
      });
    });
  }
</script>
```

## 11. Subject-Gated Audio: Layer 3 Authentic `<audio>` & Inline SVG Speaker Buttons

Include audio controls **only** when spoken pronunciation or listening comprehension matters for the subject or goal (foreign languages, phonetics, oral/reading fluency, past-exam listening, or an explicit user request)—**omit them completely** on non-audio subjects (math, algorithms/CS, physics, pure anatomy/geography diagrams) to keep visuals uncluttered:

- **Authentic source recordings first (Layer 3 browser HTML only)**: when the workspace already has real recordings (e.g., JLPT/IELTS/TOEFL past-exam listening MP3/M4A/WAV in `materials/` or `interactives/assets/`), deliver via **Layer 3** (including Orca's built-in browser) and **prefer native `<audio controls src="../materials/…">`** over synthetic TTS; never place `<audio>` or `<video>` in Orca Layer 1 inline HTML.
- **`window.speechSynthesis` fallback (Layer 1 local-image-free pages & Layer 3 pages without recordings)**: on **Orca chat (Layer 1)** pages with **no local image files** (inline `<svg>` diagrams, dialogue/example panels, sentence-slot widgets, Anki `type:` diffs, Card Review Sessions—never `<img src="*.svg">`) and **Layer 3** pages (`§10` raster scenes included) when no authentic recording exists, place compact **inline-`<svg>` speaker icon buttons** (never verbose text buttons) beside target words and example sentences; start `hidden`, unhide only when `"speechSynthesis" in window`, and set an explicit BCP-47 `lang` (e.g., `"ja-JP"`); for voice ranking after `voiceschanged` and kana-reading word playback, use [context-reading.md](./context-reading.md) §3:

```html
<style>
  .viz-speak:not([hidden]) { display: inline-flex; align-items: center; justify-content: center; vertical-align: middle; width: 1.5rem; height: 1.5rem; margin-inline-start: 0.25rem; padding: 0; border: 1px solid var(--border, light-dark(#e4e4e7, #27272a)); border-radius: var(--radius, 0.375rem); background: transparent; color: var(--muted-foreground, light-dark(#52525b, #a1a1aa)); cursor: pointer; }
  .viz-speak:hover { background: var(--accent, light-dark(#f4f4f5, #27272a)); color: var(--accent-foreground, light-dark(#18181b, #fafafa)); }
  .viz-speak:focus-visible { outline: 2px solid var(--ring, light-dark(#2563eb, #60a5fa)); outline-offset: 2px; }
</style>
<p>公園<strong>から</strong>歩く <button type="button" class="viz-speak" data-say="公園から歩く" data-lang="ja-JP" aria-label="Listen: 公園から歩く" hidden><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg></button></p>
<script>
  if ("speechSynthesis" in window) {
    document.querySelectorAll(".viz-speak").forEach((btn) => {
      btn.hidden = false; if (!btn.dataset.say || btn.dataset.ttsBound) return; btn.dataset.ttsBound = "1"; // bind once
      btn.addEventListener("click", () => {
        if (window.vizSpeak) return window.vizSpeak(btn.dataset.say, btn.dataset.lang); // ranked voice, context-reading.md §3
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(btn.dataset.say); u.lang = btn.dataset.lang;
        window.speechSynthesis.speak(u);
      });
    });
  }
</script>
```
