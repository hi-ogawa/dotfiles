#!/usr/bin/env node
// Export Claude Code session transcripts to one Markdown file per session.
// Usage: node export-sessions.mjs <output-dir> [projects-dir]

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// Keys that end up in a conversation by accident. This can't catch every secret.
const SECRET_RE =
  /sk-ant-[\w-]{20,}|\bsk-(?:proj-|svcacct-)[\w-]{32,}|github_pat_\w{30,}|\bgh[opsur]_\w{30,}|\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}/g;
// One argument is enough to recognize most tool calls
const TOOL_ARG_KEYS = ["command", "file_path", "path", "url", "query", "pattern", "skill", "description"];

function main() {
  const [outputDir, projectsDir = path.join(os.homedir(), ".claude/projects")] = process.argv.slice(2);
  if (!outputDir) {
    console.error("usage: node export-sessions.mjs <output-dir> [projects-dir]");
    process.exit(1);
  }
  let count = 0;
  for (const project of fs.readdirSync(projectsDir).sort()) {
    const projectDir = path.join(projectsDir, project);
    if (!fs.statSync(projectDir).isDirectory()) continue;
    // Subagent transcripts are in subfolders, so they are left out
    for (const file of fs.readdirSync(projectDir).filter((f) => f.endsWith(".jsonl"))) {
      const session = convert(readRecords(path.join(projectDir, file)));
      if (!session) continue;
      const id = path.basename(file, ".jsonl");
      const dir = path.join(outputDir, session.started.slice(0, 7));
      fs.mkdirSync(dir, { recursive: true });
      // The title can change between runs, so replace the earlier file of this session
      for (const old of fs.readdirSync(dir).filter((f) => f.endsWith(`-${id}.md`))) {
        fs.rmSync(path.join(dir, old));
      }
      const name = `${session.started.slice(0, 10)}-${slugify(session.title)}-${id}.md`;
      const markdown = `---\nid: ${id}\n${session.markdown}`;
      fs.writeFileSync(path.join(dir, name), markdown.replace(SECRET_RE, "[REDACTED]"));
      count++;
    }
  }
  console.log(`exported ${count} sessions to ${outputDir}`);
}

function readRecords(file) {
  const seen = new Set();
  const records = [];
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    let record;
    try {
      record = JSON.parse(line);
    } catch {
      continue; // Blank, or cut off mid-write
    }
    if (record.uuid && seen.has(record.uuid)) continue;
    seen.add(record.uuid);
    records.push(record);
  }
  return records;
}

function convert(records) {
  const blocks = [];
  let speaker;
  let firstPrompt;
  const add = (who, time, text) => {
    if (who !== speaker || who !== "Assistant") blocks.push(`## ${who} · ${formatTime(time)}`);
    speaker = who;
    blocks.push(text);
  };
  for (const r of records) {
    if (r.isMeta || r.isSidechain) continue;
    if (r.type === "user") {
      const text = contentText(r.message.content);
      if (!text) continue;
      if (r.isCompactSummary) {
        add("Compaction summary", r.timestamp, text);
      } else if (r.origin && r.origin.kind !== "human") {
        add(`System (${r.origin.kind})`, r.timestamp, text);
      } else {
        firstPrompt ??= text;
        add("User", r.timestamp, text);
      }
    } else if (r.attachment?.type === "queued_command") {
      // A message sent while the agent was working
      const text = contentText(r.attachment.prompt);
      if (text) add(r.attachment.commandMode === "task-notification" ? "System (task-notification)" : "User", r.timestamp, text);
    } else if (r.type === "assistant") {
      for (const c of r.message.content) {
        if (c.type === "text" && c.text.trim()) add("Assistant", r.timestamp, c.text.trim());
        if (c.type === "tool_use") add("Assistant", r.timestamp, formatToolCall(c));
      }
    }
  }
  const dated = records.filter((r) => r.timestamp);
  const cwd = records.find((r) => r.cwd)?.cwd;
  if (!firstPrompt || cwd?.startsWith(os.tmpdir() + path.sep)) return;
  const title =
    records.findLast((r) => r.customTitle)?.customTitle ??
    records.findLast((r) => r.aiTitle)?.aiTitle ??
    firstPrompt.split("\n")[0].slice(0, 80);
  const started = formatTime(dated[0].timestamp);
  const ended = formatTime(dated.at(-1).timestamp);
  const markdown = `title: ${JSON.stringify(title)}\ncwd: ${cwd}\nstarted: ${started}\nended: ${ended}\n---\n\n${blocks.join("\n\n")}\n`;
  return { title, started, markdown };
}

function contentText(content) {
  const parts = typeof content === "string" ? [{ type: "text", text: content }] : (content ?? []);
  return parts
    .map((c) => (c.type === "text" ? c.text : c.type === "image" ? "*[image]*" : ""))
    .join("\n\n")
    .replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "")
    .trim();
}

function formatToolCall({ name, input }) {
  const key = TOOL_ARG_KEYS.find((k) => typeof input[k] === "string");
  const line = (key ? input[key] : JSON.stringify(input)).replace(/\s*\n\s*/g, " ⏎ ").replaceAll("`", "'");
  return `🔧 **${name}** \`${line.length > 200 ? `${line.slice(0, 200)}…` : line}\``;
}

function slugify(text) {
  return text.replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 50).replace(/^-|-$/g, "");
}

// Local time as YYYY-MM-DD HH:mm
function formatTime(iso) {
  return new Date(iso).toLocaleString("sv-SE").slice(0, 16);
}

main();
