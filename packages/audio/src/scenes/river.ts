/**
 * River: slow water against stone steps, a hush of open air, a single far temple bell now and
 * then. No melody, so it can sit under a whole day.
 */
import type { AudioGraph } from '../graph/create-graph';
import { startAir } from '../synth/air';
import { strikeBell } from '../synth/bell';
import { pluck, swell } from '../synth/envelope';
import { pickOne, rand } from '../synth/math';
import { amp, filter, noise, osc, playNoise } from '../synth/nodes';
import { PA, SA, SA_LOW } from '../synth/pitch';
import { every } from '../synth/scheduler';
import { createVoice } from '../synth/voice';
import { createBed, type Bed } from './bed';

function lap(graph: AudioGraph, destination: AudioNode, time: number) {
  const voice = createVoice(graph, graph.ambientVoices, {
    destination,
    pan: rand(-0.7, 0.7),
    gain: rand(0.05, 0.11),
  });
  if (!voice) return;
  const rise = rand(0.5, 1.1);
  const fall = rand(1.2, 2.4);
  const wash = filter(voice, 'bandpass', rand(320, 620), 0.8);
  wash.frequency.setValueAtTime(320, time);
  wash.frequency.linearRampToValueAtTime(rand(620, 980), time + rise);
  wash.frequency.linearRampToValueAtTime(280, time + rise + fall);
  const env = amp(voice);
  const end = swell(env.gain, time, { rise, hold: 0.05, fall, peak: 1 });
  const water = noise(voice, graph.pinkNoise);
  water.connect(wash);
  wash.connect(env);
  env.connect(voice.input);
  playNoise(voice, water, time, end + 0.05);
  voice.seal();
}

/** A small bubble under a step. */
function bubble(graph: AudioGraph, destination: AudioNode, time: number) {
  const voice = createVoice(graph, graph.ambientVoices, {
    destination,
    pan: rand(-0.6, 0.6),
    gain: rand(0.012, 0.03),
  });
  if (!voice) return;
  const f = rand(380, 900);
  const env = amp(voice);
  pluck(env.gain, time, { attack: 0.006, peak: 1, decay: 0.05 });
  const tone = osc(voice, 'sine', f);
  tone.frequency.setValueAtTime(f, time);
  tone.frequency.exponentialRampToValueAtTime(f * rand(1.4, 1.9), time + 0.09);
  tone.connect(env);
  env.connect(voice.input);
  voice.play(tone, time, time + 0.4);
  voice.seal();
}

export function startRiver(graph: AudioGraph, fadeIn: number): Bed {
  const bed = createBed(graph, { fadeIn, send: 0.3 });
  const now = graph.ctx.currentTime;
  bed.addSustained(startAir(graph, bed.input, 0.05));
  bed.addTimer(
    every(
      graph.ctx,
      () => rand(0.9, 2.2),
      (time) => lap(graph, bed.input, time),
      now + 0.1,
    ),
  );
  bed.addTimer(
    every(
      graph.ctx,
      () => rand(0.5, 2.8),
      (time) => bubble(graph, bed.input, time),
      now + 0.6,
    ),
  );
  bed.addTimer(
    every(
      graph.ctx,
      () => rand(26, 60),
      (time) => {
        const voice = createVoice(graph, graph.ambientVoices, {
          destination: bed.input,
          pan: rand(-0.4, 0.4),
        });
        if (!voice) return;
        strikeBell(voice, {
          frequency: pickOne([SA_LOW * 1.5, SA, PA]),
          time,
          decay: rand(4, 6),
          level: rand(0.025, 0.04),
          brightness: 0.15,
        });
        voice.seal();
      },
      now + rand(6, 12),
    ),
  );
  return bed;
}
