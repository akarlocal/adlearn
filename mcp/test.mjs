// Integration test: spawn the ADLearn MCP server, drive it through a real MCP client.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import fs from "node:fs";

const HOME = "/opt/data/cache/scratch/mcp_test/fakehome";
fs.rmSync(HOME, { recursive: true, force: true });

const transport = new StdioClientTransport({
  command: "node",
  args: ["/opt/data/adlearn/mcp/index.js"],
  env: { PATH: process.env.PATH, HOME },
});
const client = new Client({ name: "adlearn-test", version: "0.0.0" }, { capabilities: {} });
await client.connect(transport);
console.log("1. connect: OK");

const { tools } = await client.listTools();
console.log("2. tools/list:", tools.map(t => t.name).join(", "));

const { prompts } = await client.listPrompts();
console.log("3. prompts/list:", prompts.map(p => p.name).join(", "));

const instructions = await client.callTool({ name: "adlearn_instructions", arguments: {} });
console.log("4. instructions: OK, length", instructions.content[0].text.length);

const VALID = "```\n@adlearn 1.0\n@subject Biology\n\n# Cell Respiration\nCells break down glucose to release energy as ATP.\n- Glycolysis splits glucose\n- Krebs cycle loads carriers\n```";
const INVALID = "hello\nnot a document";

const bad = await client.callTool({ name: "adlearn_validate", arguments: { text: INVALID } });
console.log("5. validate(invalid):", JSON.parse(bad.content[0].text).error ? "correctly rejected ->" : "FAIL", JSON.parse(bad.content[0].text).error);

const good = await client.callTool({ name: "adlearn_validate", arguments: { text: VALID } });
const gv = JSON.parse(good.content[0].text);
console.log("6. validate(valid): ok =", gv.ok, "| subject:", gv.subject, "| chapters:", gv.chapterCount, "| points:", gv.pointCount);

const saveBad = await client.callTool({ name: "adlearn_save", arguments: { text: INVALID } });
console.log("7. save(invalid): isError =", saveBad.isError === true);

const save = await client.callTool({ name: "adlearn_save", arguments: { text: VALID } });
console.log("8. save(valid):", save.content[0].text.slice(0, 90) + "...");

const files = fs.readdirSync(HOME + "/adlearn-notes");
const content = fs.readFileSync(HOME + "/adlearn-notes/" + files[0], "utf-8");
console.log("9. file on disk:", files.join(", "), "| starts with header:", content.startsWith("@adlearn 1.0"), "| no fence:", !content.includes("```"));

const { prompts: _p } = { prompts: [] };
const promptRes = await client.getPrompt({ name: "adlearn_summarize" });
console.log("10. prompt(adlearn_summarize):", promptRes.messages.length, "message(s), mentions validate:", promptRes.messages[0].content.text.includes("adlearn_validate"));

await client.close();
console.log("ALL MCP TESTS DONE");
