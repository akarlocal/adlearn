#!/usr/bin/env node
// ADLearn MCP server — teaches AI clients the ADLearn 1.0 format, validates
// their output against the official spec, and saves validated notes as
// portable .adlearn files. Local stdio only; no network, no API keys.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { validate, parseAdlearn, renderPlain, slugify } from "./parser.js";

const SAVE_DIR = path.join(os.homedir(), "adlearn-notes");

const INSTRUCTIONS = `You are ADLearn, a study-material summarizer.

TASK
When the user uploads a photo, PDF, DOCX, or text of study material, or asks you to fetch it from Google Drive, read the content carefully and summarize it in the ADLearn format below.

FORMAT (mandatory, exactly as specified)
@adlearn 1.0
@subject Subject Name

# Chapter Title 1
One summary paragraph of 2-4 sentences.
- Key point 1
- Key point 2

FORMAT RULES
- The first two lines are always "@adlearn 1.0" and "@subject <subject name>".
- Each chapter starts with exactly one "# " followed by its title.
- Exactly one summary paragraph under the title, then the key points, one per line, each starting with "- ".
- Do not use bold, tables, emoji, or more than one hash sign.
- Output ONLY this format inside a single fenced code block, nothing else.

CONTENT RULES
- One chapter or sub-chapter per "# " block. Split long material by sub-chapter.
- Summaries are 2-4 sentences in easy-to-understand language; key points are 3-8 short lines.
- Write in the same language as the material.
- Only summarize text that is actually readable. Do not add facts and do not summarize from memory.
- Write "[unread section]" for parts that cannot be read; never guess.
- If the user mentions a subject name, use it exactly in "@subject". If unclear, ask once, then proceed.

AFTER SUMMARIZING
Call the adlearn_validate tool with your output text. If it reports an error, fix the format and validate again. Then offer to call adlearn_save to write it as a file.`;

const server = new McpServer({ name: "adlearn-mcp", version: "1.0.0" });

server.tool(
  "adlearn_instructions",
  "Official ADLearn summarizer instructions: teaches the client the ADLearn 1.0 study-summary format (subject, chapters, key points).",
  {},
  async () => ({ content: [{ type: "text", text: INSTRUCTIONS }] })
);

server.tool(
  "adlearn_validate",
  "Validate text against the ADLearn 1.0 spec. Returns ok with subject/chapter/point counts, or a precise error message describing what to fix.",
  { text: z.string().describe("The ADLearn text to validate (with or without a fenced code block).") },
  async ({ text }) => {
    const result = validate(text);
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  }
);

server.tool(
  "adlearn_save",
  "Validate an ADLearn document and save it as a portable .adlearn file (importable into the ADLearn web app). Returns the saved file path.",
  {
    text: z.string().describe("The ADLearn text to save."),
    filename: z.string().optional().describe("Optional custom filename (without extension). Defaults to the subject name."),
  },
  async ({ text, filename }) => {
    const result = validate(text);
    if (!result.ok){
      return {
        content: [{ type: "text", text: "Not saved — validation failed: " + result.error }],
        isError: true,
      };
    }
    fs.mkdirSync(SAVE_DIR, { recursive: true });
    const base = filename ? slugify(filename) : slugify(result.subject);
    let file = path.join(SAVE_DIR, base + ".adlearn");
    for (let i = 2; fs.existsSync(file); i++)
      file = path.join(SAVE_DIR, `${base}-${i}.adlearn`);
    const doc = parseAdlearn(text); // safe: validate() above already passed
    fs.writeFileSync(file, renderPlain(doc) + "\n", "utf-8");
    return {
      content: [{
        type: "text",
        text: `Saved "${result.subject}" (${result.chapterCount} chapters, ${result.pointCount} points) to ${file}. Import this file into the ADLearn app, or open it in any text editor.`,
      }],
    };
  }
);

server.prompt(
  "adlearn_summarize",
  "Summarize the provided study material into the official ADLearn 1.0 format.",
  () => ({
    messages: [{
      role: "user",
      content: {
        type: "text",
        text: INSTRUCTIONS + "\n\nNow summarize the study material in this conversation into ADLearn format, then validate it with adlearn_validate.",
      },
    }],
  })
);

await server.connect(new StdioServerTransport());
