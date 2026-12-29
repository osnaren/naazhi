/** Paper tear: a run of tiny fibre snaps over a dry rasp. Short bursts chain into one long tear. */
import { decayTail, pluck, swell } from '../synth/envelope';
import { rand } from '../synth/math';
import { amp, filter, noise, playNoise } from '../synth/nodes';
import type { CueDefinition } from './types';

export const paperTear: CueDefinition = {
  level: 0.16,
  send: 0.1,
  render({ graph, voice, time, ratio }) {
    const rasp = filter(voice, 'bandpass', 2900 * ratio, 0.7);
    const env = amp(voice);
    const end = swell(env.gain, time, { rise: 0.02, hold: 0.03, fall: 0.1, peak: 0.4 });
    const body = noise(voice, graph.whiteNoise);
    body.connect(rasp);
    rasp.connect(env);
    env.connect(voice.input);
    playNoise(voice, body, time, end + 0.02);

    let at = time;
    for (let i = 0; i < 5; i++) {
      at += rand(0.006, 0.028);
      const snap = filter(voice, 'highpass', rand(2400, 5200) * ratio, 0.8);
      const hit = amp(voice);
      pluck(hit.gain, at, { attack: 0.001, peak: rand(0.35, 1), decay: 0.006 });
      const grain = noise(voice, graph.whiteNoise);
      grain.connect(snap);
      snap.connect(hit);
      hit.connect(voice.input);
      playNoise(voice, grain, at, at + 0.001 + decayTail(0.006));
    }
  },
};
