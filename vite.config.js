import { existsSync, readdirSync } from 'node:fs';

const fightDirectory = new URL('./public/audio/fights/', import.meta.url);
const fightTracks = existsSync(fightDirectory)
  ? readdirSync(fightDirectory, { withFileTypes: true })
    .filter(entry => entry.isFile() && /\.(mp3|ogg|wav|m4a|aac|webm)$/i.test(entry.name))
    .map(entry => `/audio/fights/${encodeURI(entry.name)}`)
  : [];

export default {
  define: { __FIGHT_TRACKS__: JSON.stringify(fightTracks) },
};
