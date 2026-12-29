/** Paper fall: a loose sheet turning over in the air and settling. */
import { swell } from '../synth/envelope';
import { amp, filter, noise, playNoise } from '../synth/nodes';
import type { CueDefinition } from './types';

export const paperFall: CueDefinition = {
  level: 0.11,
  send: 0.25,
  render({ graph, voice, time, ratio }) {
    // Three soft flaps, each lower and quieter than the one before.
    [0, 0.17, 0.38].forEach((offset, i) => {
      const at = time + offset;
      const flap = filter(voice, 'bandpass', (1500 - i * 380) * ratio, 0.9);
      const env = amp(voice);
      const end = swell(env.gain, at, { rise: 0.05, hold: 0.01, fall: 0.15, peak: 1 - i * 0.28 });
      const air = noise(voice, graph.pinkNoise);
      air.connect(flap);
      flap.connect(env);
      env.connect(voice.input);
      playNoise(voice, air, at, end + 0.03);
    });
  },
};
