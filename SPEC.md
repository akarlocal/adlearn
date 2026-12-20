# ADLearn Format — Specification v1.0

ADLearn is a **plain-text, model-agnostic summary format for study material**.
Any LLM (Claude, Gemini, ChatGPT) can produce it from a prompt; any app can
parse it. No API, no vendor lock-in: the learner uses the AI they already pay
for, and owns the result as a portable file.

## Grammar

```
document   := header meta block+
header     := "@adlearn 1.0"
meta       := ("@subject" | "@pelajaran") " " subject-name
block      := heading paragraph bullet*
heading    := "# " title                 (exactly one hash)
paragraph  := a single short paragraph (2–4 sentences)
bullet     := "- " point                 (one point per line)
```

## Rules

1. The first line is always `@adlearn 1.0` (format name + version).
2. The second line is the subject line. `@subject` is the canonical directive;
   `@pelajaran` is a v1.0 alias and parsers MUST accept both.
3. Each chapter/sub-chapter is one `# ` block: heading, one paragraph, then
   bullet points. Long material is split into multiple blocks, one per
   sub-chapter.
4. Summary and bullets use plain text only: **no bold (`**`), no tables, no
   emoji, no multi-level hashes (`##`)**.
5. The subject name and summary text are written in **the same language as the
   source material**.
6. Only summarize content that is actually readable in the source. Never add
   facts from memory. Mark unreadable parts as `[unread section]` (or
   `[bagian tidak terbaca]` in Indonesian material) — never guess.
7. When a generator wraps output in a fenced code block (recommended for
   copy-paste), parsers SHOULD strip leading/trailing ``` fences.

## Example document

```
@adlearn 1.0
@subject Biology

# Cell Respiration
Cells break down glucose to release energy in the form of ATP. The process has three main stages and takes place partly in the cytoplasm, partly in the mitochondria.
- Glycolysis splits glucose into two pyruvate molecules in the cytoplasm
- The Krebs cycle releases carbon dioxide and loads electron carriers
- Oxidative phosphorylation produces most of the ATP

# Photosynthesis
Plants convert light energy into chemical energy stored in glucose. It happens in the chloroplasts and has light-dependent and light-independent parts.
- Light reactions split water and produce ATP and NADPH
- The Calvin cycle fixes carbon dioxide into glucose
- Oxygen is released as a by-product
```

## Parser notes

- Parse line-by-line; state machine with states: `EXPECT_HEADER`,
  `EXPECT_META`, `EXPECT_HEADING`, `IN_BLOCK`.
- `# ` starts a new block; `- ` inside a block appends a point; any other
  non-empty line inside a block is the paragraph (exactly one expected).
- A reference implementation: `reference/parser.py` (Python, zero deps).
