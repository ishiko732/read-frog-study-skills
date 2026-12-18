# Context Reading Passages, In-Place Popups & TTS Voice Selection (Language Subjects)

**Scope**: this guide applies **only** to language learning and review (foreign-language vocabulary, grammar, reading, listening). Never apply it to math, code, physics, or other non-language subjects; those keep their normal `LessonAssets` (`interactive-visuals.md` §2).

A **context passage** is a short, coherent text (story, dialogue, diary, notice) that re-uses today's new or missed items and the learner's high-lapse Read Frog items inside words the learner already knows. It is an **Exploratory** consolidation widget, not a `Practice` widget: it takes no graded input, and the learner reads it to retrieve meaning in context. Build it with `interactive-visuals.md` §1 (file, theme, offline, modular sizing) and §3 (layer delivery).

## 1. The 3/2/5 Word-Pool Mix

The 3/2/5 split describes the **target content-word pool** of the passage. It does not describe the share of all running text.

| Slot | Share of pool | Source (`Known` only) |
| :- | :- | :- |
| **New / Again** | ~30% | Items taught this session, or rated/answered `Again` / missed in this session's checks and drills. |
| **High-lapse** | ~20% | Read Frog items with `lapses ≥ 2`: SQLite cache `cards.lapses` joined to `notebase_rows` (`study-review` `references/sqlite-analytics.md`), or a single-page `list_cards` / `list_review_history` fallback. |
| **Known** (`已知`) | ~50% | Stable known content words: earlier passed lessons, cards with no recent lapse, or `profile.md`-level vocabulary. |

Keep each slot within ±10 percentage points of its target (on cold start, the 20% and 50% slots together stay near 70%). Round small pools sensibly (a 6-item pool is about 2 / 1 / 3).

**Global limits**:

- **Unfamiliar density ≤ 15–20%**: across all content-word tokens of the passage, tokens the learner has not yet stably met (this session's new/`Again` items plus any untaught word) stay at most 20%, and target 15%. Replace an untaught word with a known word rather than adding it.
- **Length**: Chinese and Japanese 120–220 characters; English and other space-delimited languages 80–150 words.
- **Highlights**: at most 5–8 highlighted items per passage. When the pool holds more, split it into several passages (`<lesson>-ctx1.html`, `<lesson>-ctx2.html`), one page per passage.
- **Natural text**: every highlighted item is used in a meaning-bearing slot with correct collocation and register. Never string items together into a word list dressed as prose.

**Cold start (no `lapses ≥ 2` evidence)**: when Read Frog is unbound, offline, has no exported history, or no item reaches `lapses ≥ 2`, fill the 20% slot in this order, and say which source you used in one line:

1. Recent weak items: `active` entries in `mistakes/`, or recent `Again` / `Hard` revlogs (`review_rating ∈ {1, 2}`).
2. Hard items of the current lesson (hinted points, prerequisite gaps, `confused_with` partners in `graph.json`).
3. Known words, which grow the 50% `Known` slot.

**Never fabricate review history.** A popup tag says "often missed" or shows a miss count (`忘过 N 次` / `Missed N×`) only when `N = lapses(i)` comes from `Known`. A fallback item is tagged `最近出错 / Recent miss` or `本课难点 / This lesson`.

- *Bad*: no Read Frog binding, but the popup tags `たものです` with "常错 · 忘过 3 次"; or a 400-character passage with 15 highlights and 30% untaught words.
- *Good*: a 180-character diary with 3 new words, 2 SQLite-evidenced `lapses ≥ 2` grammar points, and known words; on cold start, the 2 grammar slots come from `mistakes/` and are tagged "最近出错".

## 2. Recall-First Highlights & In-Place Popup

- **Category colors, no inline gloss**: mark new/`Again` words and high-lapse (or fallback weak) grammar/words with two distinct styles that differ in more than color (dashed underline vs. tinted chip, WCAG 1.4.1). Show a two-entry legend. Never print the reading, translation, or meaning inline, so the learner tries to recall first.
- **Plain learner-facing labels**: page titles, legends, counts, and popup tags use natural language: `生词 / New`, `常错 · 忘过 3 次 / Often missed · Missed 3×` (`最近出错 / Recent miss` on cold start), and `已知 / Known` (e.g. `已知 5`). Never expose internal codes or field names such as `3/2/5`, `Scaffold`, `脚手架`, `pool`, or `lapses` (*Bad*: `生词 · 3/2/5`, `lapses 3`); `Scaffold` and `lapses` appear only in the §4 contract, where `Known` already names the evidence set.
- **Highlight matching (Japanese)**: find each target in the text by full forms, in this order: the dictionary form → a variant kanji form (`補塡/補填`, `乱用/濫用`) → the all-kana form (`ぜいたく`) → a 2-kanji 交ぜ書き form (first kanji + kana tail, or kana head + last kanji: `石鹸` → `石けん`, `足下` → `足もと`). Trim the last character as a fallback **only** for hiragana-final inflecting words (verbs, い-adjectives, `〜する` stems). Never trim an all-kanji word: `slice(0, -1)` misses `石けん` and wrongly highlights `悪者` for `悪人` or `洗面所` for `洗面台`.
- **Real controls**: each highlight is a `<button type="button">` (keyboard focusable), so it passes the honest-affordance rule.
- **Popup beside the word**: clicking a highlight opens one floating panel next to that word with the reading, a category tag, a short meaning, one confusion/usage note, and a speaker button. Position it from `getBoundingClientRect()` and clamp it inside the viewport: flip above the word when there is no room below, cap its height at the viewport height minus padding (set in JS, never `100vh`), scroll inside it, and clamp `top` against the capped height so a short viewport (e.g. a 180 px frame with a 230 px panel) never clips it. Close it on an outside click, `Esc` (return focus to the word), or a second click on the same word.
- **Frequency rank (recorded only)**: when the item's Read Frog note or SQLite row holds a real frequency-rank value (a field such as `rank` or `frequency`), show it on the popup tag line next to the category tag, formatted from that value (`词频 #4,100` / `Rank #4,100`). When no recorded rank exists (most grammar points, words without that field), omit the label entirely; never guess, estimate, or round a rank from model knowledge.
- **Collapsed whole-passage translation**: below the passage, add one toggle that shows or hides a full translation in the learner's interface language (`course.language`). It starts collapsed (a native `<details>` without `open`, or a button with `aria-expanded="false"` controlling a `hidden` region), so the learner reads and recalls first, then expands it to check. This is not an inline gloss: it sits below the passage, never beside a highlight, and never marks which words map to which highlight.
- **Never jump**: no `#footnote` anchors, page-bottom glossaries, or `scrollIntoView` that moves the reading line. A compact review table below the passage is optional, and the popup never depends on it.
- **Theme & width**: use host tokens with `light-dark()` fallbacks (`--popover`, `--popover-foreground`, `--border`, `--chart-1`, `--chart-2`), never a hardcoded `#fff` panel or `:root` overrides. Keep the shell fluid (`width: 100%`); cap only prose at `max-width: 72ch` and the popup at `min(22rem, calc(100vw - 1.5rem))`.
- **Anti-cheat link**: the passage is exploratory. A follow-up `Practice` round goes in a separate file and uses fresh sentences, never sentences shown in or toggleable from the passage (`ReusesExplore`, `interactive-visuals.md` §4).

```html
<style>
  .viz-ctx { width: 100%; box-sizing: border-box; color: var(--foreground, light-dark(#171717, #fafafa)); }
  .viz-ctx p { max-width: 72ch; font-size: 1.125rem; line-height: 2; }
  .viz-hl { font: inherit; color: inherit; background: none; border: 0; padding: 0 0.125rem; cursor: pointer; border-radius: 0.25rem; }
  .viz-hl[data-cat="new"] { border-bottom: 2px dashed var(--chart-1, light-dark(#2563eb, #60a5fa)); }
  .viz-hl[data-cat="lapse"] { background: color-mix(in srgb, var(--chart-2, light-dark(#ea580c, #fb923c)) 16%, transparent); border-bottom: 2px solid var(--chart-2, light-dark(#ea580c, #fb923c)); }
  .viz-hl:focus-visible { outline: 2px solid var(--ring, light-dark(#2563eb, #60a5fa)); outline-offset: 2px; }
  .viz-pop { position: fixed; z-index: 50; width: min(22rem, calc(100vw - 1.5rem)); box-sizing: border-box; padding: 0.75rem 0.875rem; border: 1px solid var(--border, light-dark(#e5e7eb, #27272a)); border-radius: var(--radius, 0.5rem); background: var(--popover, light-dark(#fff, #18181b)); color: var(--popover-foreground, light-dark(#171717, #fafafa)); box-shadow: 0 8px 24px color-mix(in srgb, #000 18%, transparent); overflow-y: auto; overscroll-behavior: contain; }
  .viz-trans summary { cursor: pointer; color: var(--muted-foreground, light-dark(#52525b, #a1a1aa)); }
  .viz-pop small { color: var(--muted-foreground, light-dark(#52525b, #a1a1aa)); }
</style>
<div class="viz-ctx">
  <p><small>图例：<span class="viz-hl" data-cat="new" style="cursor:default">生词 3</span> · <span class="viz-hl" data-cat="lapse" style="cursor:default">常错 2</span> · 已知 5</small></p>
  <p id="viz-story">若い頃は駅に<button type="button" class="viz-hl" data-cat="new" data-k="直結">直結</button>した喫茶店に通っ<button type="button" class="viz-hl" data-cat="lapse" data-k="たものです">たものです</button>。</p>
  <details class="viz-trans"><summary>显示/隐藏译文</summary><p lang="zh-CN">年轻时我常去一家与车站直接相连的咖啡店。</p></details>
</div>
<div class="viz-pop" id="viz-pop" role="dialog" aria-modal="false" aria-labelledby="viz-pop-w" hidden>
  <strong id="viz-pop-w"></strong> <small id="viz-pop-r"></small>
  <button type="button" class="viz-speak" id="viz-pop-say" aria-label="Listen" hidden><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg></button>
  <div><small id="viz-pop-t"></small> <small id="viz-pop-f"></small></div>
  <div id="viz-pop-m"></div>
  <div><small id="viz-pop-n"></small></div>
</div>
<script>
  // Gloss data: r = reading (kana), t = evidenced natural-language tag (miss count = recorded lapses),
  // f = recorded frequency rank copied from the note/SQLite field (omit the key when none is recorded), m = meaning, n = confusion/usage note.
  const GLOSS = {
    "直結": { r: "ちょっけつ", t: "生词", f: 4100, m: "直接相连", n: "多用于「駅に直結」。" },
    "たものです": { r: "たものです", t: "常错 · 忘过 3 次", m: "过去常常……", n: "接动词た形，怀旧回忆；≠「ものだ」感叹。" }
  };
  const pop = document.getElementById("viz-pop");
  let anchor = null;
  function closePop(restoreFocus) {
    if (pop.hidden) return;
    pop.hidden = true;
    if (restoreFocus && anchor) anchor.focus();
    anchor = null;
  }
  function openPop(el) {
    const g = GLOSS[el.dataset.k];
    if (!g) return;
    anchor = el;
    document.getElementById("viz-pop-w").textContent = el.dataset.k;
    document.getElementById("viz-pop-r").textContent = g.r ? `[${g.r}]` : "";
    document.getElementById("viz-pop-t").textContent = g.t;
    document.getElementById("viz-pop-f").textContent = Number.isInteger(g.f) ? `词频 #${g.f.toLocaleString("en-US")}` : "";
    document.getElementById("viz-pop-m").textContent = g.m;
    document.getElementById("viz-pop-n").textContent = g.n;
    document.getElementById("viz-pop-say").onclick = () => window.vizSpeakWord?.(el.dataset.k, g.r);
    pop.hidden = false;
    const r = el.getBoundingClientRect(), gap = 8, pad = 12, vh = innerHeight;
    // Cap height in JS (never 100vh, interactive-visuals.md §1) so short viewports scroll inside, never clip.
    pop.style.maxHeight = `${Math.max(0, vh - 2 * pad)}px`;
    const popH = Math.min(pop.offsetHeight, vh - 2 * pad);
    let top = r.bottom + gap;
    if (top + popH > vh - pad) top = r.top - popH - gap;
    pop.style.top = `${Math.max(pad, Math.min(top, vh - popH - pad))}px`;
    pop.style.left = `${Math.min(innerWidth - pop.offsetWidth - pad, Math.max(pad, r.left))}px`;
  }
  document.getElementById("viz-story").addEventListener("click", (e) => {
    const el = e.target.closest(".viz-hl");
    if (!el) return;
    e.stopPropagation();
    el === anchor ? closePop(false) : openPop(el);
  });
  document.addEventListener("click", (e) => { if (!pop.contains(e.target)) closePop(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePop(true); });
  addEventListener("resize", () => closePop(false));
  addEventListener("scroll", () => closePop(false), { passive: true });
</script>
```

## 3. High-Quality `window.speechSynthesis` Voice Selection

Audio stays subject-gated (`interactive-visuals.md` §1): add speaker buttons only where pronunciation or listening matters. On Orca Layer 1 inline HTML, use `window.speechSynthesis` (never `<audio>`); on Layer 3, prefer authentic recordings when they exist (`ux-guidelines.md` §11) and keep TTS speaker buttons and the voice picker below as a fallback for items without a recording; a recording never disables or hides them.

- **Fail safe & fresh voices**: read `window.speechSynthesis` once into a nullable `synth`, and make every helper return early when it is missing, so nothing throws in engines without TTS. `getVoices()` is often empty or stale at first load and some engines never fire `voiceschanged`; warm the list on `voiceschanged` (`addEventListener`, else `onvoiceschanged`), but re-read `getVoices()` and re-rank at **every** speak instead of caching a voice.
- **One listener per button**: bind each `[data-say]` button once (`data-tts-bound` guard) and expose `window.vizSpeak`, so the base `ux-guidelines.md` §11 snippet and this one never stack two listeners that cancel each other.
- **Rank, never restrict**: installed voices differ per machine and browser, so the name priority is only a default order, never a whitelist. Match by `lang` prefix, then by name priority, then fall back to the first voice of that language, then to the engine default with only `u.lang` set (also when `getVoices()` is empty). Japanese default order: `Google 日本語` > `Otoya` > `O-Ren` > `Hattori` > `Kyoko`; other languages prefer `Google` / `Natural` / `Premium` / `Enhanced` names. Never drop an unlisted voice.
- **Switchable voice & rate**: on pages with speaker buttons, add one compact picker rendered from the live `getVoices()` on load and on `voiceschanged`. It offers "Auto (recommended)" plus this machine's same-language voices, a "show all voices" toggle (also used automatically when no same-language voice exists), and rate options `0.8×` / `1.0×` / `1.15×`. The learner's voice and rate override the default order for every word and sentence call, persist in `localStorage` wrapped in `try`/`catch` (sandboxed iframes may throw), and fall back to Auto when the saved voice is not installed here. With 0 voices, keep the picker `hidden`; buttons still speak through `u.lang`.
- **Word vs. sentence text**: a single Japanese word with a kana `reading` is spoken from the reading, because isolated kanji are often misread (e.g. `客席` read by on'yomi guesswork). Exceptions: if the reading is not pure kana (romaji, notes), speak the surface form; on any voice not known to handle isolated kana (every voice except `Google` ones, including unknown or learner-chosen voices), a reading with small `ゃゅょ` (拗音) can be clipped when spoken alone, so speak the surface form instead. Decide this from the voice actually used, chosen or ranked. Whole sentences pass the original sentence, with one exception: when the target word appears in 交ぜ書き or variant form (「石けんで手を洗う」, often read as `いしけん`), replace just that form with the word's reading before speaking, using the same rule: kana on Google voices or when the reading has no 拗音; otherwise the standard kanji form (`石鹸`). Never kana-rewrite the rest of the sentence.
- Speaker buttons start `hidden`, unhide only when `"speechSynthesis" in window`, call `speechSynthesis.cancel()` before `speak()`, and set an explicit BCP-47 `lang`.

```html
<div class="viz-tts" id="viz-tts" data-lang="ja-JP" hidden>
  <label>声音 <select id="viz-tts-voice"></select></label>
  <label><input type="checkbox" id="viz-tts-all"> 全部声音</label>
  <label>语速 <select id="viz-tts-rate"><option value="0.8">0.8×</option><option value="1">1.0×</option><option value="1.15">1.15×</option></select></label>
</div>
<script>
  const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
  // Default order only: unlisted voices stay available and selectable.
  const VOICE_PRIORITY = {
    ja: [/Google\s*日本語/i, /Otoya/i, /O-Ren/i, /Hattori/i, /Kyoko/i],
    en: [/Google/i, /Natural/i, /Premium|Enhanced/i, /Samantha|Daniel/i],
  };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };
  const prefs = { voice: store.get("viz-tts-voice") || "", rate: Number(store.get("viz-tts-rate")) || 1 };
  // No voice cache: re-read getVoices() at every call so an empty or stale first list never locks in.
  const voices = () => (synth ? synth.getVoices() : []);
  const sameLang = (v, lang) => (v.lang ?? "").toLowerCase().startsWith(lang.slice(0, 2).toLowerCase());
  function rankedVoice(lang) {
    const vs = voices().filter((v) => sameLang(v, lang));
    for (const rx of VOICE_PRIORITY[lang.slice(0, 2).toLowerCase()] ?? [/Google/i, /Natural/i, /Premium|Enhanced/i]) {
      const hit = vs.find((v) => rx.test(v.name));
      if (hit) return hit;
    }
    return vs[0] ?? null; // null: engine default through u.lang
  }
  // The learner's saved voice wins whenever it is installed on this machine.
  const currentVoice = (lang) => voices().find((v) => v.voiceURI === prefs.voice) ?? rankedVoice(lang);
  window.vizSpeak = (text, lang = "ja-JP") => {
    if (!synth || !text) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = prefs.rate;
    const v = currentVoice(lang);
    if (v) u.voice = v;
    synth.speak(u);
  };
  // Single word: prefer the kana reading; only Google voices get isolated 拗音 kana.
  function wordText(surface, reading, lang) {
    const kana = (reading ?? "").replace(/[\s・]/g, "");
    const pureKana = /^[\u3040-\u30ffー]+$/.test(kana);
    const google = /Google/i.test(currentVoice(lang)?.name ?? "");
    const yoon = /[ゃゅょャュョ]/.test(kana);
    return pureKana && (google || !yoon) ? kana : surface;
  }
  window.vizSpeakWord = (surface, reading, lang = "ja-JP") => {
    if (synth) window.vizSpeak(wordText(surface, reading, lang), lang);
  };
  // Sentence whose target appears as 交ぜ書き/variant (石けん): swap only that form, e.g.
  // vizSpeakSentence("石けんで手を洗う", "石けん", "石鹸", "せっけん").
  window.vizSpeakSentence = (sentence, shownForm, standard, reading, lang = "ja-JP") => {
    if (!synth) return;
    const swap = shownForm && shownForm !== standard;
    window.vizSpeak(swap ? sentence.split(shownForm).join(wordText(standard, reading, lang)) : sentence, lang);
  };
  function renderPicker() {
    const box = document.getElementById("viz-tts");
    if (!box || !synth) return;
    const lang = box.dataset.lang || "ja-JP", all = voices();
    const sel = document.getElementById("viz-tts-voice");
    let list = document.getElementById("viz-tts-all").checked ? all : all.filter((v) => sameLang(v, lang));
    if (!list.length) list = all; // no same-language voice: offer every installed voice
    const saved = all.find((v) => v.voiceURI === prefs.voice);
    if (saved && !list.includes(saved)) list = [saved, ...list];
    const rec = rankedVoice(lang);
    sel.replaceChildren(new Option(rec ? `自动（推荐：${rec.name}）` : "自动", ""),
      ...list.map((v) => new Option(`${v.name} · ${v.lang}`, v.voiceURI)));
    sel.value = saved ? saved.voiceURI : "";
    document.getElementById("viz-tts-rate").value = String(prefs.rate);
    box.hidden = all.length === 0; // 0 voices: hide the picker, keep buttons working
  }
  if (synth) {
    if (synth.addEventListener) synth.addEventListener("voiceschanged", renderPicker);
    else synth.onvoiceschanged = renderPicker;
    renderPicker();
    setTimeout(renderPicker, 600); // engines that never fire voiceschanged
    document.getElementById("viz-tts-voice")?.addEventListener("change", (e) => {
      prefs.voice = e.target.value;
      store.set("viz-tts-voice", prefs.voice);
    });
    document.getElementById("viz-tts-rate")?.addEventListener("change", (e) => {
      prefs.rate = Number(e.target.value) || 1;
      store.set("viz-tts-rate", String(prefs.rate));
    });
    document.getElementById("viz-tts-all")?.addEventListener("change", renderPicker);
    // Sentence buttons: <button class="viz-speak" data-say="<original sentence>" data-lang="ja-JP">
    document.querySelectorAll(".viz-speak").forEach((b) => {
      b.hidden = false;
      if (!b.dataset.say || b.dataset.ttsBound) return; // one listener per button (shared with ux-guidelines.md §11)
      b.dataset.ttsBound = "1";
      b.addEventListener("click", () => window.vizSpeak(b.dataset.say, b.dataset.lang));
    });
  }
</script>
```

- *Bad*: `new SpeechSynthesisUtterance("客席")` on the first available voice before `voiceschanged`; speaking a whole sentence from a kana rewrite; filtering `getVoices()` down to the priority names so a machine without `Kyoko` or `Google 日本語` gets no voice or no choice; or an unguarded `localStorage` call that throws in a sandboxed iframe.
- *Good*: word button → `vizSpeakWord("客席", "きゃくせき")` (Google voice: kana; other voices: surface, because of `きゃ`); sentence button → `vizSpeak("若い頃は…たものです。")`; a learner who picks `Microsoft Nanami` at `0.8×` hears every word and sentence in that voice and rate, and 拗音 readings still fall back to the surface form because it is not a Google voice.

## 4. Contract

- **Domain**: `LanguageSubject` = the course or task teaches a natural language (vocabulary, grammar, reading, listening); `Known` = workspace files and Read Frog results; `ContextPassages` = context-passage widgets built under this guide. For `p ∈ ContextPassages`: `Pool(p)` = highlighted target items plus scaffold content words; `New(p)`, `Weak(p)`, `Scaffold(p)` = the §1 30% / 20% / 50% slots, a partition of `Pool(p)` (pairwise disjoint, union `Pool(p)`; an item that is both new/`Again` and high-lapse belongs to `New(p)`; `Scaffold(p)` is the Known slot, labelled `已知` / `Known` in the UI and named `Scaffold` here only because `Known` is the evidence set); `Share(p, S)` = `|S| / |Pool(p)|`; `lapses(i)` = the largest `lapses` value recorded in `Known` for item `i`'s Read Frog cards (SQLite `cards.lapses`, `list_cards`, or `get_card`), undefined when `Known` records none; `LapseEvidence` = `{i: lapses(i) is defined ∧ lapses(i) ≥ 2}`; `ShownLapses(p, i)` = the lapse count `p` prints for `i`, undefined when it prints none; `rank(i)` = the frequency-rank value recorded in `Known` for item `i` (a Read Frog note or SQLite field such as `rank` or `frequency`), undefined when `Known` records none; `ShownRank(p, i)` = the frequency rank `p`'s popup prints for `i`, undefined when it prints none; `Need(p)` = `round(0.2 · |Pool(p)|)`; `ScopeLapse(p)` = `(LapseEvidence ∩ target scope) \ New(p)`; `Fallback1(p)` = items outside `New(p)` with `active` `mistakes/` entries or recent `Again`/`Hard` revlogs in `Known`; `Fallback2(p)` = hard items of the current lesson in `Known` (hinted points, prerequisite gaps, `confused_with` partners) minus `New(p) ∪ Fallback1(p)`; `FallbackItems(p)` = `Fallback1(p) ∪ Fallback2(p)` (disjoint from `New(p)` by construction); `FilledInOrder(p)` = `Weak(p) ⊆ ScopeLapse(p) ∪ FallbackItems(p)`, `|Weak(p)| = min(Need(p), |ScopeLapse(p) ∪ FallbackItems(p)|)`, and `Weak(p)` takes every item of an earlier source in the order `ScopeLapse(p)`, `Fallback1(p)`, `Fallback2(p)` before any item of a later one, leaving the remaining gap to `Scaffold(p)`; `ColdStart(p)` = `|ScopeLapse(p)| < Need(p)`; `UnfamiliarDensity(p)` = content tokens not yet stably known ÷ all content tokens; `LengthOK(p)` = 120–220 CJK characters or 80–150 space-delimited words; `Highlights(p)` = highlighted items; `ClaimsLapse(p, i)` = `p` tags `i` as high-lapse or prints a lapse count for it; `InlineGloss(p)` = `p` prints a reading or meaning beside a highlight outside the popup (the collapsed translation below the passage is not an inline gloss); `TranslationToggle(p)` = `p` has exactly one whole-passage translation in the learner's interface language, placed below the passage inside a native `<details>` without `open` or a `hidden` region controlled by a button with `aria-expanded="false"`, so it is collapsed when the page first renders and opens only on learner action; `PopupBeside(p)` = clicking a highlight opens a viewport-clamped panel next to it that closes on outside click and `Esc`; `JumpsAway(p)` = opening a gloss scrolls or navigates away from the reading line; `Distinct(p)` = highlight categories differ by more than color. `SpeakerButtons` = TTS buttons; for `b ∈ SpeakerButtons`: `IsWord(b)` = speaks one word, `reading(b)` = its kana reading if any, `surface(b)` = its written form, `Sentence(b)` = the original sentence of a sentence button, except that a target word shown in 交ぜ書き or variant form is replaced by `ReadingRule` applied to its standard form and reading (§3), `Spoken(b)` = text passed to `speak`, `ReadingRule(b)` = §3 choice between `reading(b)` and `surface(b)`; `RanksVoices` = at every speak, the voice is re-picked from a fresh `getVoices()` by language prefix + §3 default name order, which only orders and never removes installed voices (no priority voice → first same-language voice → engine default through `u.lang`, also with 0 voices), every TTS helper returns without throwing when `speechSynthesis` is missing, and each `[data-say]` button has exactly one click listener; `UsesChoice(b)` = `b` speaks with the learner's saved voice when it is installed on this machine (else `RanksVoices`) and with the saved rate, and `ReadingRule(b)` reads the voice actually used; `VoiceOptions(p)` = a page with speaker buttons offers the §3 picker built from live `getVoices()` (same-language voices, a show-all fallback, rates `0.8`/`1.0`/`1.15`), stores choices only through `try`/`catch`-guarded `localStorage`, and hides the picker when no voice exists; `AudioSubject` = the `interactive-visuals.md` §1 audio gate holds.
- **Pre**: `LanguageSubject ∧ CanDeliverHTML` (`interactive-visuals.md` §4).
- **Post**: every delivered `p ∈ ContextPassages` satisfies the invariants below and is saved per `interactive-visuals.md` §1.
- **Invariants**:
  - **Language-only** (`ContextPassages ≠ ∅ → LanguageSubject`): never build context passages for non-language subjects.
  - **3/2/5 pool** (`∀p: |Share(p, New(p)) − 0.3| ≤ 0.1 ∧ Share(p, Weak(p)) ≤ 0.3 ∧ Share(p, Scaffold(p)) ≥ 0.4 ∧ |Share(p, Weak(p) ∪ Scaffold(p)) − 0.7| ≤ 0.1 ∧ FilledInOrder(p) ∧ (Weak(p) \ LapseEvidence ≠ ∅ → ColdStart(p)) ∧ (¬ColdStart(p) → |Share(p, Weak(p)) − 0.2| ≤ 0.1 ∧ |Share(p, Scaffold(p)) − 0.5| ≤ 0.1)`): use in-scope evidenced high-lapse items first, then `Fallback1`, then `Fallback2`, then scaffold words; this rejects `4/3/3` (scaffold < 40%) and a cold-start `3/7/0`.
  - **Density, length & cap** (`∀p: UnfamiliarDensity(p) ≤ 0.2 ∧ LengthOK(p) ∧ |Highlights(p)| ≤ 8`): target density 15% and 5–8 highlights; split oversized pools into more passages.
  - **No fabricated history** (`∀p, ∀i ∈ Highlights(p): ClaimsLapse(p, i) → i ∈ LapseEvidence ∧ (ShownLapses(p, i) is defined → ShownLapses(p, i) = lapses(i))`): never show `lapses = 3` for an item whose recorded count is `2`.
  - **Recorded frequency rank only** (`∀p, ∀i ∈ Highlights(p): (ShownRank(p, i) is defined → rank(i) is defined ∧ ShownRank(p, i) = rank(i)) ∧ (rank(i) is undefined → ShownRank(p, i) is undefined)`): show `词频 #N` only when `N` is the recorded rank; never guess or estimate one.
  - **Recall-first popup & collapsed translation** (`∀p: ¬InlineGloss(p) ∧ PopupBeside(p) ∧ ¬JumpsAway(p) ∧ Distinct(p) ∧ TranslationToggle(p)`).
  - **Voice & reading** (`(∀b ∈ SpeakerButtons: AudioSubject ∧ RanksVoices ∧ UsesChoice(b) ∧ (IsWord(b) → Spoken(b) = ReadingRule(b)) ∧ (¬IsWord(b) → Spoken(b) = Sentence(b))) ∧ (∀p ∈ ContextPassages: SpeakerButtons ≠ ∅ → VoiceOptions(p))`).
