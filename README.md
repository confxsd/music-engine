# music-engine

A small, **zero-dependency** synth engine for rendering arrangements of classical
music — as **8-bit chiptune**, a warm **music box**, or a **holy/glorious
orchestra** — to `.wav`. Pure JavaScript: the same modules render offline in
Node (to bounce a file) and live in the browser (Web Audio) via the included
player.

The trick is a clean separation:

- **Compositions** (`src/scores/`) hold only the _notes_ — melody, chords, form —
  each transcribed from a verified MIDI of the real piece.
- **Styles** (`src/styles/`) hold only the _sound_ — which instrument plays each
  role, the tempo, and the master FX.

So every piece × every style is a finished arrangement, for free.

```
            musicbox        chip8bit         orchestral
Waltz No.2  cozy bells      NES square       symphonic strings
O Fortuna   dark celesta    driving chip     choir + organ + brass
```

## Quick start

```bash
npm run render                     # O Fortuna, orchestral → output/ofortuna-orchestral.wav
npm run render waltz2 chip8bit     # <score> <style>
npm run render ofortuna musicbox 120   # + tempo override
npm run play                       # live player at http://localhost:5176/player/
```

No install step — there are no dependencies. (Node ≥ 18.)

### Live player

`npm run play` opens a page that drives **this same engine**: pick a piece, pick
a style, drag tempo / tone / reverb / volume, hear it re-render instantly, and
download the exact `.wav` you're hearing.

## How it sounds 8-bit (and how it sounds like an orchestra)

The engine is a NES-style core — band-limited **pulse / triangle / sawtooth /
noise (LFSR)** oscillators, ADSR envelopes, vibrato/glide/pitch-envelopes — plus
the production touches that make it musical: **unison detuning** and
**octave-stacking** (one oscillator becomes a full string/choir section), a
per-voice lowpass, and a master bus (Schroeder reverb, ping-pong delay,
soft-clip, bitcrush, filters, normalize). Same primitives, very different
results depending on the style config.

## Architecture

```
src/
  index.mjs          public API
  core/
    notes.mjs        note names ("Eb5") -> frequency
    oscillators.mjs  PolyBLEP pulse/saw, triangle, NES noise LFSR
    envelope.mjs     ADSR
    voice.mjs        one note: oscillator + env + vibrato/glide/unison/stack/pan
    instruments.mjs  the palette (chip, music-box, and symphonic presets)
    effects.mjs      master bus: reverb, delay, lowpass/highpass, bitcrush, clip
    song.mjs         authoring helpers (sequences, waltz accompaniment, drums)
    arrange.mjs      binds a composition (notes) to a style (sound)
    sequencer.mjs    Song -> stereo buffers (with seamless looping)
    wav.mjs          16-bit PCM WAV encoder
  scores/            compositions (notes only)
    waltz2.mjs       Shostakovich — Waltz No. 2
    ofortuna.mjs     Orff — O Fortuna (Carmina Burana)
  styles/            sound configs
    chip8bit.mjs     NES-style square chiptune
    musicbox.mjs     warm, cozy triangle/sine
    orchestral.mjs   choir + organ + brass + timpani, cathedral reverb
bin/render.mjs       CLI: render a score+style to a .wav
player/              live browser player (same engine)
```

## Add a piece

Drop a file in `src/scores/` exporting a composition (its notes, organized by
role: `lead`, `bell`, `arp`, `pah`, `bass`, `pad`, `drums`) and a default build
function. Register it in `src/scores/index.mjs`. It instantly works in every
style and shows up in the player.

## Add a style

Drop a config in `src/styles/` mapping each role to an instrument (+ tempo, +
master FX), register it in `src/styles/index.mjs`. It instantly applies to every
piece.

## Programmatic use

```js
import { renderSong, encodeWav } from "./src/index.mjs";
import { buildOFortuna } from "./src/scores/ofortuna.mjs";
import fs from "fs";

const { channels, sampleRate } = renderSong(buildOFortuna({ style: "orchestral" }));
fs.writeFileSync("ofortuna.wav", encodeWav(channels, sampleRate));
```

## Notes on the music

Melodies are transcribed from verified public MIDI files of each work and used as
input data for synthesis; the compositions encode pitch/rhythm so the engine can
play them. The two works (Shostakovich's _Waltz No. 2_ and Orff's _O Fortuna_)
are referenced for educational/non-commercial demonstration of the engine.

## License

MIT — see [LICENSE](LICENSE).
