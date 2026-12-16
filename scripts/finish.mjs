// Renders a composition, evens out the loudness and saves frames to check.
// Usage: node scripts/finish.mjs <CompositionId> <slug>
import { execFileSync, execSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";

const [id, slug] = process.argv.slice(2);
if (!/^[A-Za-z0-9-]+$/.test(id ?? "") || !/^[a-z0-9-]+$/.test(slug ?? "")) {
  throw new Error("Usage: node scripts/finish.mjs <CompositionId> <slug>");
}
const findBin = () => {
  const root = path.join(process.env.LOCALAPPDATA, "Microsoft/WinGet/Packages");
  const pkg = readdirSync(root).find((d) => d.startsWith("Gyan.FFmpeg"));
  const build = readdirSync(path.join(root, pkg)).find((d) => d.startsWith("ffmpeg-"));
  return path.join(root, pkg, build, "bin");
};
const bin = findBin();
const ff = (args) => execFileSync(path.join(bin, "ffmpeg.exe"), ["-v", "error", "-y", ...args], { stdio: "inherit" });

mkdirSync("out/weekly", { recursive: true });
const raw = `out/weekly/${slug}.raw.mp4`;
const final = `out/weekly/${slug}.mp4`;
execSync(`npx remotion render ${id} ${raw} --concurrency=75% --x264-preset=veryfast --log=error`, { stdio: "inherit" });
ff(["-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", final]);
ff(["-i", final, "-vf", "fps=2/3,scale=300:-1,tile=6x4", "-frames:v", "1", `out/weekly/${slug}.check.png`]);
if (!existsSync(final)) throw new Error("No video was produced");
const info = execFileSync(path.join(bin, "ffprobe.exe"), ["-v", "error", "-show_entries", "format=duration,size:stream=codec_name,width,height", "-of", "default=nw=1", final]);
mkdirSync("output", { recursive: true });
copyFileSync(final, `output/${slug}.mp4`);
console.log(`output/${slug}.mp4\n${final}\n${info}`);
