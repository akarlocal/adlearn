// ADLearn v1.0 parser + validator (mirrors reference/parser.py and the web app parser).
export const HEADER = "@adlearn 1.0";
const META_RE = /^@(subject|pelajaran)\s+(.+)$/;

export class AdlearnError extends Error {
  constructor(msg){ super(msg); this.name = "AdlearnError"; }
}

export function stripFences(text){
  let lines = text.trim().split("\n").map(l => l.replace(/\r$/, ""));
  if (lines.length && lines[0].startsWith("```")) lines = lines.slice(1);
  if (lines.length && lines[lines.length - 1].startsWith("```")) lines = lines.slice(0, -1);
  return lines.join("\n");
}

export function parseAdlearn(text){
  const doc = { format: "ADLEARN", version: "1.0", subject: "", chapters: [] };
  const lines = stripFences(text).split("\n");
  if (!lines.length || lines[0].trim() !== HEADER)
    throw new AdlearnError('Not an ADLEARN document. First line must be "@adlearn 1.0".');
  const m = lines.length > 1 ? lines[1].trim().match(META_RE) : null;
  if (!m) throw new AdlearnError('Second line must be "@subject <name>" (or the "@pelajaran" alias).');
  doc.subject = m[2].trim();

  let ch = null;
  for (const raw of lines.slice(2)){
    const ln = raw.trim();
    if (!ln) continue;
    if (ln.startsWith("##"))
      throw new AdlearnError(`Heading "${ln.slice(0, 40)}…" uses more than one hash; exactly one "#" is allowed.`);
    if (ln.startsWith("# ")){
      ch = { title: ln.slice(2).trim(), summary: "", points: [] };
      doc.chapters.push(ch);
    } else if (ln.startsWith("- ") && ch){
      ch.points.push(ln.slice(2).trim());
    } else if (ch && !ch.summary){
      ch.summary = ln;
    } else if (ch){
      ch.summary += " " + ln;
    } else {
      throw new AdlearnError(`Unexpected line before the first chapter: ${JSON.stringify(ln.slice(0, 40))}`);
    }
  }
  if (!doc.chapters.length) throw new AdlearnError('No chapters found: expected at least one "# " heading.');
  for (const c of doc.chapters)
    if (!c.summary) throw new AdlearnError(`Chapter "${c.title}" has no summary paragraph.`);
  return doc;
}

/** Never throws: returns { ok, ...doc } or { ok:false, error }. */
export function validate(text){
  try{
    const doc = parseAdlearn(text);
    return {
      ok: true,
      subject: doc.subject,
      chapterCount: doc.chapters.length,
      pointCount: doc.chapters.reduce((n, c) => n + c.points.length, 0),
      chapters: doc.chapters.map(c => ({ title: c.title, points: c.points.length })),
      preview: renderPlain(doc),
    };
  } catch (err){
    return { ok: false, error: err.message };
  }
}

/** Re-render the doc in canonical form (normalized whitespace, no fences). */
export function renderPlain(doc){
  const out = [HEADER, `@subject ${doc.subject}`];
  for (const c of doc.chapters){
    out.push("", `# ${c.title}`, c.summary);
    for (const p of c.points) out.push(`- ${p}`);
  }
  return out.join("\n");
}

/** Filesystem-safe name from a subject, e.g. "Cell Bio (Unit 2)" -> "cell-bio-unit-2". */
export function slugify(s){
  const slug = s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug || "untitled";
}
