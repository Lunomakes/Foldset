// Export the film's cues (same constants as the picture) to out/cues.json for the score.
import { mkdirSync, writeFileSync } from 'node:fs';
import { CUES, DUR, BPM } from '../film.js';

mkdirSync(new URL('../out', import.meta.url), { recursive: true });
writeFileSync(new URL('../out/cues.json', import.meta.url), JSON.stringify({ dur: DUR, bpm: BPM, cues: CUES }, null, 1));
console.log(`wrote out/cues.json: ${CUES.length} cues`);
