// Score registry — every piece that can be rendered, by name. Add a new score
// here and it appears in the live player automatically. (The CLI imports scores
// by filename directly, so it doesn't depend on this list.)

import { buildWaltz2 } from "./waltz2.mjs";
import { buildOFortuna } from "./ofortuna.mjs";

export const scores = {
  waltz2: { label: "Waltz No. 2", build: buildWaltz2 },
  ofortuna: { label: "O Fortuna", build: buildOFortuna },
};
