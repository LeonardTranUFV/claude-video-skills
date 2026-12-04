#!/usr/bin/env node
// Download a video (or take a local file), save evenly spaced frames and a timestamped
// transcript, so Claude can "watch" it. Needs Node 22+, ffmpeg/ffprobe; URLs need yt-dlp;
// videos without captions need `npx hyperframes models install parakeet`.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const args = process.argv.slice(2);
const opts = {};
const inputs = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--frames") opts.frames = Number(args[++i]);
  else if (args[i] === "--lang") opts.lang = String(args[++i] || "").toLowerCase();
  else inputs.push(args[i]);
}
if (inputs.length !== 1) {
  console.error('Usage: node watch.mjs "<url-or-file>" [--frames N] [--lang xx]');
  process.exit(1);
}
const input = inputs[0];

function run(cmd, cmdArgs) {
  const r = spawnSync(cmd, cmdArgs, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.error?.code === "ENOENT") return { missing: true, status: 127, stdout: "", stderr: "" };
  return r;
}
function stop(message, code = 1) {
  console.error(message);
  process.exit(code);
}

// npx is a .cmd file on Windows, which Node cannot spawn directly, so run its JS entry point.
function npx(cmdArgs) {
  const cli = join(dirname(process.execPath), "node_modules", "npm", "bin", "npx-cli.js");
  return existsSync(cli) ? run(process.execPath, [cli, ...cmdArgs]) : run("npx", cmdArgs);
}

function findYtDlp() {
  const options = [["yt-dlp"], ["python", "-m", "yt_dlp"], ["python3", "-m", "yt_dlp"], ["py", "-m", "yt_dlp"]];
  return options.find(([cmd, ...pre]) => run(cmd, [...pre, "--version"]).status === 0);
}

const stamp = (s) => `[${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}]`;

const out = mkdtempSync(join(tmpdir(), "watch-"));
let video = input;
let lang = opts.lang;
const info = [];

if (/^https?:\/\//i.test(input)) {
  const found = findYtDlp();
  if (!found) stop("yt-dlp is not installed. Ask the user before installing it.", 2);
  const [cmd, ...pre] = found;
  const base = [...pre, "--no-playlist", "--js-runtimes", "node", "-o", join(out, "video.%(ext)s")];

  const dl = run(cmd, [...base, "-f", "bv*[height<=720]+ba/b[height<=720]/b", "--merge-output-format", "mp4",
    "--write-info-json", "--", input]);
  if (dl.status !== 0) stop("Download failed:\n" + dl.stderr);

  const jsonPath = join(out, "video.info.json");
  if (existsSync(jsonPath)) {
    const j = JSON.parse(readFileSync(jsonPath, "utf8"));
    info.push(`Title: ${j.title || ""}`, `Creator: ${j.uploader || j.channel || ""}`,
      `Link: ${j.webpage_url || input}`, "", "Caption / description:", j.description || "(none)");
    lang ||= j.language?.split("-")[0];
  }
  // Captions are a separate call: YouTube sometimes rate-limits them, which must not sink the download.
  const want = lang || "en";
  run(cmd, [...base, "--skip-download", "--write-subs", "--write-auto-subs",
    "--sub-langs", `${want},${want}-orig,${want}-US`, "--sub-format", "vtt", "--", input]);

  video = readdirSync(out).map((f) => join(out, f)).find((f) => /\.(mp4|webm|mkv|mov)$/i.test(f));
  if (!video) stop("No video file was downloaded (photo or carousel post?). Folder: " + out);
} else {
  if (!existsSync(input)) stop("File not found: " + input);
  video = resolve(input);
}

const probe = run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video]);
if (probe.missing) stop("ffmpeg / ffprobe not found. Ask the user before installing it.", 2);
if (probe.status !== 0) stop("ffprobe could not read the file:\n" + probe.stderr);
const duration = Number(probe.stdout.trim()) || 0;
info.push("", `Length: ${duration.toFixed(1)} seconds`);
writeFileSync(join(out, "info.txt"), info.join("\n"));

// Frames: sample the middle of equal slices, so the first one is not a black intro.
const count = Math.max(1, Math.min(opts.frames || Math.min(40, Math.ceil(duration / 2) || 10), 200));
for (let i = 0; i < count; i++) {
  const t = duration > 0 ? (duration * (i + 0.5)) / count : i;
  const name = `frame_${String(i + 1).padStart(3, "0")}_${t.toFixed(1)}s.jpg`;
  run("ffmpeg", ["-v", "error", "-ss", t.toFixed(2), "-i", video, "-frames:v", "1",
    "-vf", "scale='min(1280,iw)':-2", "-q:v", "3", "-y", join(out, name)]);
}

function fromCaptions() {
  const vtt = readdirSync(out).find((f) => f.endsWith(".vtt"));
  if (!vtt) return null;
  const lines = [];
  let last = "";
  for (const block of readFileSync(join(out, vtt), "utf8").split(/\r?\n\r?\n/)) {
    const m = block.match(/(?:(\d+):)?(\d{2}):(\d{2})\.\d{3}\s+-->/);
    if (!m) continue;
    const rows = block.split(/\r?\n/);
    const text = rows.slice(rows.findIndex((l) => l.includes("-->")) + 1)
      .map((l) => l.replace(/<[^>]+>/g, "").trim()).filter(Boolean);
    // Auto captions roll: each block repeats the previous line. Keep only new lines.
    for (const line of text) {
      if (line === last) continue;
      last = line;
      lines.push(`${stamp(Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3]))} ${line}`);
    }
  }
  return lines.length ? lines.join("\n") : null;
}

// Parakeet covers these and detects the language itself. Anything else goes to Whisper.
const PARAKEET = "bg hr cs da nl en et fi fr de el hu it lv lt mt pl pt ro sk sl es sv ru uk".split(" ");

function fromSpeech() {
  const audio = run("ffprobe", ["-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", video]);
  if (!audio.stdout.trim()) return { text: "", note: "the video has no sound" };

  const useWhisper = lang && !PARAKEET.includes(lang);
  const extra = useWhisper ? ["--engine", "whisper", "--model", "small", "--language", lang] : [];
  const work = join(out, "speech");
  mkdirSync(work);
  const CHUNK = 240; // long audio crashes the transcriber, so cut it into whole-second pieces
  const words = [];
  for (let start = 0; start < Math.max(duration, 1); start += CHUNK) {
    const wav = join(work, "chunk.wav");
    const length = Math.min(CHUNK, Math.max(1, Math.ceil(duration - start)));
    const cut = run("ffmpeg", ["-v", "error", "-y", "-ss", String(start), "-i", video, "-vn", "-ac", "1",
      "-ar", "16000", "-af", "apad", "-t", String(length), wav]);
    if (cut.status !== 0) return { text: "", note: "could not extract the audio: " + cut.stderr };
    const json = join(work, "transcript.json");
    rmSync(json, { force: true });
    const r = npx(["-y", "hyperframes", "transcribe", wav, "-d", work, "--json", ...extra]);
    if (!existsSync(json)) {
      return { text: "", note: "speech-to-text FAILED. Check `npx hyperframes models list`.\n" + (r.stderr || r.stdout).slice(-800) };
    }
    const data = JSON.parse(readFileSync(json, "utf8"));
    const list = Array.isArray(data) ? data : data.words || data.segments || [];
    for (const w of list) words.push({ at: start + (w.start || 0), text: String(w.text || w.word || "").trim() });
  }
  rmSync(work, { recursive: true, force: true });

  const lines = [];
  let line = null;
  for (const w of words.filter((x) => x.text)) {
    if (!line) line = { at: w.at, text: [] };
    line.text.push(w.text);
    if (/[.!?]$/.test(w.text) || w.at - line.at >= 8) {
      lines.push(`${stamp(line.at)} ${line.text.join(" ")}`);
      line = null;
    }
  }
  if (line) lines.push(`${stamp(line.at)} ${line.text.join(" ")}`);
  return { text: lines.join("\n"), note: lines.length ? "local speech-to-text" : "no speech found (music only?)" };
}

const captions = fromCaptions();
const heard = captions ? { text: captions, note: "the video's captions" } : fromSpeech();
if (heard.text) writeFileSync(join(out, "transcript.txt"), heard.text);

const frames = readdirSync(out).filter((f) => f.startsWith("frame_")).length;
console.log(`Output: ${out}`);
console.log(`Length: ${duration.toFixed(1)}s, frames: ${frames}`);
console.log(`Transcript: ${heard.text ? "transcript.txt, from " + heard.note : "NONE - " + heard.note}`);
