# ADLearn

**Turn any study material into structured, portable summaries — using the AI
you already pay for.**

ADLearn is an open plain-text format for study summaries. You ask your own AI
assistant (Claude, Gemini, ChatGPT) to summarize a photo, PDF, DOCX, or text
into ADLearn format, then import it into any ADLearn-compatible app. No
subscription to yet another AI tool — your notes stay yours, as files.

## The format

```
@adlearn 1.0
@subject Biology

# Cell Respiration
One summary paragraph of 2-4 sentences.
- Key point 1
- Key point 2
```

Full spec: [SPEC.md](SPEC.md) · Example: [EXAMPLE-1.adlearn](EXAMPLE-1.adlearn)
· Reference parser: [reference/parser.py](reference/parser.py)

## The skill

Use the [ADLearn skill](skill/SKILL.md) with Claude (or copy the prompt into
Gemini/ChatGPT), upload your material, and paste the result into the app.

## Status

- [x] Format spec v1.0
- [x] Generator skill (English, output follows the material's language)
- [x] Reference parser (Python)
- [x] Web app (`web/index.html` — single file, no build, no account)
- [x] MCP server (`mcp/` — instructions, validator, save; `npm test` suite)

## License

Format and spec: CC0 (do whatever). Reference code: MIT.
