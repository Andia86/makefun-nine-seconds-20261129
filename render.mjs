// render.mjs — builds the "Nine seconds before the deadline" video.
// Creative: a 9-second countdown over a dark scoreboard. Entries tick in on
// the left, the leaderboard on the right shuffles then freezes, the stakes
// are on screen the whole time, and at zero a LOCKED stamp lands. The last
// 2.5 seconds are make.fun's referral end card, used exactly as the press
// pack prescribes, over the blurred frozen frame, with the referral code
// typed into the card's field.
// Usage: node render.mjs   (needs ffmpeg on PATH; writes video.mp4)
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";

const W = 1920;
const H = 1080;
const FPS = 30;
const REFERRAL_CODE = "719ss96m";
const work = join(process.cwd(), ".render-work");
mkdirSync(work, { recursive: true });

const FONT_NUM = join(process.cwd(), "assets", "JetBrainsMono.ttf");
const FONT_TXT = join(process.cwd(), "assets", "Inter.ttf");

// Feed lines: one new entry lands per second. (No apostrophes anywhere in
// on-screen text: a quote inside a drawtext string breaks the filter parse
// and leaks raw filter text onto the frame — seen in the first render.)
const FEED = [
  "09.412  entry #818  Glass Harbor  docked",
  "08.977  entry #819  Static Bloom  docked",
  "08.402  entry #820  Paper Comet  docked",
  "07.851  entry #821  Low Orbit Pie  docked",
  "07.109  entry #822  Velvet Anvil  docked",
  "06.530  entry #823  Quiet Thunder  docked",
  "05.964  entry #824  Neon Orchard  docked",
  "04.877  entry #825  Cinder Atlas  docked",
  "03.455  entry #826  Last Lighthouse  docked",
];

// Leaderboard orders: A for seconds 9..5, B (shuffled) for 4..1, B frozen at lock.
const BOARD_A = [
  "1  Glass Harbor      0.9612",
  "2  Static Bloom      0.9588",
  "3  Paper Comet       0.9541",
  "4  Low Orbit Pie     0.9507",
  "5  Velvet Anvil      0.9499",
];
const BOARD_B = [
  "1  Static Bloom      0.9631",
  "2  Glass Harbor      0.9612",
  "3  Velvet Anvil      0.9577",
  "4  Paper Comet       0.9541",
  "5  Last Lighthouse   0.9536",
];

function esc(text) {
  return text.replace(/\\/g, "\\\\").replace(/:/g, "\\:").replace(/'/g, "\\'");
}

function dt(text, { x, y, size, color, font = FONT_TXT, box = false }) {
  let f = `drawtext=fontfile='${font}':text='${esc(text)}':x=${x}:y=${y}:fontsize=${size}:fontcolor=${color}`;
  if (box) f += ":box=1:boxcolor=0x000000@0.35:boxborderw=14";
  return f;
}

function run(args) {
  execFileSync("ffmpeg", ["-y", "-v", "error", ...args], { stdio: "inherit" });
}

function secondClip(index) {
  // index 0..8 renders the second that starts with numeral 9-index.
  const numeral = 9 - index;
  const filters = [];
  filters.push(dt("NINE SECONDS BEFORE THE DEADLINE", { x: 70, y: 56, size: 44, color: "0x8fa3c8" }));
  filters.push(dt("$100 BOUNTY  |  TOP 50 GET PAID", { x: 70, y: 118, size: 40, color: "0xf5c542" }));
  filters.push(dt(String(numeral), { x: 760, y: 210, size: 560, color: "0xffffff", font: FONT_NUM }));
  const board = index < 4 ? BOARD_A : BOARD_B;
  board.forEach((row, i) => {
    filters.push(dt(row, { x: 1230, y: 250 + i * 64, size: 40, color: "0xd7e0f2", font: FONT_NUM }));
  });
  filters.push(dt("LEADERBOARD", { x: 1230, y: 186, size: 36, color: "0x8fa3c8" }));
  for (let i = 0; i <= index; i++) {
    filters.push(dt(FEED[i], { x: 70, y: 830 - (index - i) * 52, size: 38, color: "0xa9f0c1", font: FONT_NUM }));
  }
  filters.push(dt("ENTRIES LANDING", { x: 70, y: 830 - (index + 1) * 52 - 16, size: 36, color: "0x8fa3c8" }));
  if (numeral === 1) {
    filters.push(dt("The last entry landed with 0.4 seconds to spare.", { x: 70, y: 950, size: 46, color: "0xffffff", box: true }));
  }
  const out = join(work, `sec${index}.mp4`);
  run([
    "-f", "lavfi", "-i", `color=c=0x0b0e1a:size=${W}x${H}:rate=${FPS}:duration=1`,
    "-vf", filters.join(","), "-c:v", "libx264", "-pix_fmt", "yuv420p", out,
  ]);
  return out;
}

function lockClip() {
  const filters = [];
  filters.push(dt("NINE SECONDS BEFORE THE DEADLINE", { x: 70, y: 56, size: 44, color: "0x8fa3c8" }));
  filters.push(dt("$100 BOUNTY  |  TOP 50 GET PAID", { x: 70, y: 118, size: 40, color: "0xf5c542" }));
  filters.push(dt("LEADERBOARD", { x: 1230, y: 186, size: 36, color: "0x8fa3c8" }));
  BOARD_B.forEach((row, i) => {
    filters.push(dt(row, { x: 1230, y: 250 + i * 64, size: 40, color: "0xd7e0f2", font: FONT_NUM }));
  });
  FEED.forEach((line, i) => {
    filters.push(dt(line, { x: 70, y: 830 - (FEED.length - 1 - i) * 52, size: 38, color: "0xa9f0c1", font: FONT_NUM }));
  });
  filters.push(dt("LOCKED", { x: 620, y: 330, size: 300, color: "0xff3b30", font: FONT_NUM, box: true }));
  const out = join(work, "lock.mp4");
  run([
    "-f", "lavfi", "-i", `color=c=0x0b0e1a:size=${W}x${H}:rate=${FPS}:duration=0.7`,
    "-vf", filters.join(","), "-c:v", "libx264", "-pix_fmt", "yuv420p", out,
  ]);
  return out;
}

const clips = [];
for (let i = 0; i < 9; i++) clips.push(secondClip(i));
clips.push(lockClip());

const listFile = join(work, "concat.txt");
writeFileSync(listFile, clips.map((c) => `file '${c}'`).join("\n"));
const body = join(work, "body.mp4");
run(["-f", "concat", "-safe", "0", "-i", listFile, "-c", "copy", body]);

// Tail: the card covers only the last 2.5 seconds. Split the body: the main
// part plays as rendered; the tail is the frozen last frame, blurred and
// desaturated, with the referral end card (alpha webm) overlaid untouched,
// its caret covered, and the referral code typed into its field.
const tailFilters = [
  "[0:v]split[whole][lastbit]",
  "[whole]trim=0:9.7,setpts=PTS-STARTPTS[main]",
  "[lastbit]trim=9.6:9.7,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=2.4,fps=30,gblur=sigma=28,hue=s=0.3[bg]",
  "[1:v]setpts=PTS-STARTPTS[card]",
  "[bg][card]overlay=0:0:format=auto[carded]",
  "[carded]drawbox=x=430:y=692:w=9:h=81:color=white:t=fill[covered]",
];
let last = "[covered]";
const typeStart = 1.5;
for (let i = 0; i < REFERRAL_CODE.length; i++) {
  const tag = `t${i}`;
  tailFilters.push(
    `${last}drawtext=fontfile='${FONT_NUM}':text='${REFERRAL_CODE.slice(0, i + 1)}':x=432:y=700:fontsize=62:fontcolor=0x191419:enable='gte(t,${(typeStart + i * 0.09).toFixed(2)})'[${tag}]`
  );
  last = `[${tag}]`;
}
tailFilters.push("[main]null[mcopy]");
tailFilters.push(`${last}null[tcopy]`);
tailFilters.push("[mcopy][tcopy]concat=n=2:v=1:a=0[out]");

const finalPath = join(process.cwd(), "video.mp4");
run([
  "-i", body,
  "-i", join(process.cwd(), "assets", "endcard.webm"),
  "-filter_complex", tailFilters.join(";"),
  "-map", "[out]", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", String(FPS),
  finalPath,
]);
console.log(`wrote ${finalPath}`);
rmSync(work, { recursive: true, force: true });
