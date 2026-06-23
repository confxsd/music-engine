#!/usr/bin/env node
// Render a score in a given style to a .wav file.
//
//   node bin/render.mjs [score] [style] [bpm]
//   npm run render                       # ofortuna, orchestral
//   npm run render waltz2 chip8bit       # <score> <style>
//   npm run render waltz2 musicbox 140   # + tempo override
//
// Output → output/<score>-<style>.wav
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { renderSong, encodeWav } from "../src/index.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const name = process.argv[2] || "ofortuna";
const style = process.argv[3] || "orchestral";
const bpm = process.argv[4] ? parseInt(process.argv[4], 10) : undefined;

const mod = await import(pathToFileURL(path.join(root, "src/scores", `${name}.mjs`)));
const build = mod.default;
if (typeof build !== "function") throw new Error(`score "${name}" has no default builder export`);

console.log(`rendering "${name}" [${style}]${bpm ? ` @ ${bpm} bpm` : ""}…`);
const t0 = process.hrtime.bigint();
const song = build({ style, bpm });
const { channels, sampleRate, durationSec } = renderSong(song);
const wav = encodeWav(channels, sampleRate);
const ms = Number(process.hrtime.bigint() - t0) / 1e6;

const outDir = path.join(root, "output");
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, `${name}-${style}.wav`);
fs.writeFileSync(outPath, wav);

const mb = (wav.length / 1024 / 1024).toFixed(2);
console.log(`✓ ${path.relative(root, outPath)}  (${durationSec.toFixed(1)}s, ${mb} MB, rendered in ${ms.toFixed(0)}ms)`);
