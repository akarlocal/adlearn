# adlearn-mcp

**Teach your AI the ADLearn study-summary format — and trust its output.**

An [MCP](https://modelcontextprotocol.io) server that gives any MCP client
(Claude Desktop, Claude Code, and others) three things:

| Tool | What it does |
|---|---|
| `adlearn_instructions` | The official ADLearn 1.0 summarizer instructions |
| `adlearn_validate` | Validates generated text against the spec — precise errors, so the AI can self-correct |
| `adlearn_save` | Saves a validated summary as a portable `.adlearn` file in `~/adlearn-notes/` |

Plus the `adlearn_summarize` prompt as a one-click starting point.

**Zero API cost, zero hosting.** The server runs locally over stdio; your AI
subscription does the summarizing. The saved files import into the
[ADLearn web app](https://akarlocal.github.io/adlearn/) or open in any text editor.

## Install — Claude Desktop

Add to `claude_desktop_config.json` (Claude Desktop → Settings → Developer →
Edit Config):

```json
{
  "mcpServers": {
    "adlearn": {
      "command": "npx",
      "args": ["-y", "adlearn-mcp"]
    }
  }
}
```

## Install — Claude Code

```bash
claude mcp add adlearn -- npx -y adlearn-mcp
```

## Use it

1. Say: *"Summarize this PDF/photo/DOCX using ADLearn"* (or use the
   `adlearn_summarize` prompt).
2. The AI generates, then validates its own output with `adlearn_validate`.
3. Say *"save it"* — you get `~/adlearn-notes/<subject>.adlearn`.
4. Import that file into the ADLearn app.

## The format

```text
@adlearn 1.0
@subject Biology

# Cell Respiration
One summary paragraph of 2-4 sentences.
- Key point 1
- Key point 2
```

Full spec: `SPEC.md` in the [ADLearn repository](https://github.com/akarlocal/adlearn). Reference parsers: Python and
JavaScript (this package). `@pelajaran` is accepted as an alias for `@subject`.

## Development

```bash
npm install
npm test   # node test.mjs — spawns the server and drives it via a real MCP client
```

MIT license.
