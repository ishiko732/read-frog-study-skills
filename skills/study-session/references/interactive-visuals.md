# Interactive Visuals

Use a widget when "what happens if I change X?", a side-by-side concept contrast, a geometric transformation, step-by-step execution, or multi-blank practice beats prose. If one static formula or plain sentence is enough, use that instead.

## 1. File Standard

- Save the canonical copy to `interactives/<lesson-id>-<topic-slug>.html`: a single self-contained file under 512 KB with inline `<style>`, a static first frame that renders before scripts run, and `<script>` at the end.
- Theme: use CSS variables with fallbacks (`background: var(--background, #fff); color: var(--foreground, #171717);`). Put your own tokens under a prefix such as `--viz-*`, never redefine host tokens on `:root`, and never use `height: 100vh`.
- Offline: no `fetch` or XHR to external APIs. Libraries and fonts may load only from `cdn.jsdelivr.net`, `unpkg.com`, `cdnjs.cloudflare.com`, `fonts.googleapis.com`, and `fonts.gstatic.com`. Use KaTeX from these CDNs only when SVG labels or Unicode are not enough.

## 2. Two Classes

**Exploratory** (eigenvector drag, distribution sliders, truth-table filters, algorithm steppers, parameter/numerical experiments, contrast and build-up diagrams): all computation and feedback run locally.

- **Side-by-Side Contrast Diagram**, for two confused concepts, a missed boundary condition, or a `confused_with` edge in `graph.json`: a minimal two-column inline SVG with the conflated or over-strong version on the left and the true structure, subset, or boundary on the right. Use at most 2 high-contrast accent colors, one sentence under each column naming the difference, and a short legend; it takes no input and grades nothing. For a conditional rule `∀x (P(x) → Q(x))`, show the real counterexample (`P ∧ ¬Q`) apart from a `¬P` case, which never triggers the rule and so cannot violate it.
- **Progressive Build-Up Diagram**, for a mechanism or flow with 3 or more parts or steps: never one all-at-once diagram with every detail, which is a reference sheet, not teaching. Add one part or edge per step (`A → B`, then `C`, then the feedback edge) so the learner watches the system assemble: one stepper (Step 1/2/3 with Previous and Next) that highlights the new piece under a one-sentence caption, or, where HTML does not render (e.g. `cli`), 2–3 successive Mermaid or ASCII diagrams in chat.

**Practice** (proof-line completion, row-reduction fill-ins, derivation checkpoints, core-step code fill-ins):

1. Never put answers, expected values, regex matchers, hashes, or pass/fail logic anywhere in HTML or JS. Learners can read the source, and client-side matching misgrades equivalent math. Never put a Practice form in the same file as an Exploratory diagram that explains the rule it tests or shows verdicts (`✓`/`✗`, true/false labels, takeaway captions): when the learner asks for both, build and present both HTML files — the exploratory diagram first, then a separate practice widget without it, whose figures show only the neutral problem setup (raw shapes, tables, or unlabeled cases).
   - Bad: putting exploration and practice in one file, or generating only `L01-topic-practice.html` and omitting the exploratory HTML file when asked for both.
   - Good: two separate files (`interactives/L01-topic-explore.html` + `interactives/L01-topic-practice.html`) — one exploratory diagram, one answer-free practice page.
2. Check only completeness locally (e.g. "Step 3 is empty").
3. Serialize the inputs into readable text and send it back: call the host's callback where one exists, and always keep a **Copy Response for Agent** button with a read-only `<textarea>` fallback.

```html
<div class="viz-actions">
  <button type="button" id="copy-btn">Copy Response for Agent</button>
  <span id="copy-status" aria-live="polite"></span>
</div>
<textarea id="payload" readonly hidden rows="4"></textarea>
<script>
  function buildSubmission() {
    const v = (id) => document.getElementById(id).value.trim() || "(empty)";
    return ["[Practice Submission — L03 Nullspace Basis]",
      `1. Pivot columns: ${v("step-1")}`,
      `2. Special solutions: ${v("step-2")}`].join("\n");
  }
  document.getElementById("copy-btn").addEventListener("click", async () => {
    const text = buildSubmission();
    const status = document.getElementById("copy-status");
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = "Copied. Paste it into the chat.";
    } catch {
      const box = document.getElementById("payload");
      box.hidden = false;
      box.value = text;
      box.select();
      status.textContent = "Copy the text below into the chat.";
    }
  });
</script>
```

## 3. Presenting by `providers.ui`

With `"auto"`, detect the host from the environment (for example, `ORCA_CHAT_SCRATCH_DIR` means Orca).

| `ui` | How |
| :- | :- |
| `orca` | Copy the file to `$ORCA_CHAT_SCRATCH_DIR/<lesson>-<topic>-<4hex>.html`, then emit `::orca-visual{file="<that name>" title="<Title>"}` on its own line outside code blocks. Audio and video do not play there; open those in Orca's browser tab instead. |
| `codex` | Open it in the built-in browser preview; wire the host callback if one is exposed. |
| `claude` | Show it as an HTML artifact or preview when available. |
| `cli` | Print a link to the file and a short Markdown or ASCII summary in chat. |
