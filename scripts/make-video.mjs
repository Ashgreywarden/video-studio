// One command from topic to finished video.
//   npm run make -- "Why you should plan tomorrow tonight"
//   npm run make                 (next topic in WEEKLY-VIDEOS.md)
//   npm run make -- --post       (next topic, and post it as the settings say)
// Claude Code follows automation/weekly-video.md. The finished MP4 lands in output/.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const post = args.includes("--post");
const topic = args.filter((a) => a !== "--post").join(" ").trim();
const steps = readFileSync(path.join(root, "automation/weekly-video.md"), "utf8").replace(/^---[\s\S]*?---\s*/, "");

const prompt = [
  `The project folder is ${root}. Use it wherever the steps name a project folder.`,
  topic && `For this run the topic is ${JSON.stringify(topic)}. Use it instead of the list. Settings still come from WEEKLY-VIDEOS.md. In step 8, only add the finished line under Done.`,
  !post && "This run only makes the video: skip step 7 and do not upload or post anything.",
  "MCP tools can take a moment to connect. If an elevenlabs or postiz tool looks missing, load it by name with ToolSearch before deciding it is unavailable.",
  steps,
].filter(Boolean).join("\n\n");

const child = spawn("claude", ["-p", "--permission-mode", "auto", ...(post ? [] : ["--disallowedTools", "mcp__postiz"])], {
  cwd: root,
  stdio: ["pipe", "inherit", "inherit"],
});
child.on("error", () => {
  console.error("Could not start Claude Code. Install it and sign in first: https://claude.com/claude-code");
  process.exitCode = 1;
});
child.on("exit", (code) => (process.exitCode = code ?? 1));
child.stdin.end(prompt);
console.log(`Making a video${topic ? ` about: ${topic}` : " from the next topic"}. This takes several minutes.`);
