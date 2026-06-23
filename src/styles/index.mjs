// Style registry. Add a new .mjs config here and it's instantly available to
// the renderer (`npm run music waltz2 <style>`) and the live player.

import { musicbox } from "./musicbox.mjs";
import { chip8bit } from "./chip8bit.mjs";
import { orchestral } from "./orchestral.mjs";

export const styles = { orchestral, musicbox, chip8bit };

export function resolveStyle(style) {
  if (!style) return musicbox;
  if (typeof style === "object") return style;
  const found = styles[style];
  if (!found) throw new Error(`unknown style "${style}". Available: ${Object.keys(styles).join(", ")}`);
  return found;
}
