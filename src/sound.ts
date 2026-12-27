// 効果音。音声ファイルは使わず、ブラウザの中で音を作る。

import { settings } from './settings';

/** [高さ（Hz）, 始まる時間（秒）, 長さ（秒）] の並び */
const SOUNDS = {
  hit: [[988, 0, 0.14], [784, 0.13, 0.28]],
  bigHit: [[784, 0, 0.12], [988, 0.1, 0.12], [1319, 0.2, 0.34]],
  miss: [[247, 0, 0.16], [196, 0.15, 0.26]],
  win: [[523, 0, 0.14], [659, 0.13, 0.14], [784, 0.26, 0.14], [1047, 0.39, 0.5]],
} satisfies Record<string, [number, number, number][]>;

let context: AudioContext | null = null;

/** タップの処理の中で呼ぶ。そうしないと鳴らないブラウザがある */
export function playSound(name: keyof typeof SOUNDS) {
  if (!settings.sound || !('AudioContext' in window)) return;
  context ??= new AudioContext();
  void context.resume();
  for (const [frequency, start, length] of SOUNDS[name]) {
    const from = context.currentTime + start;
    const oscillator = context.createOscillator();
    const volume = context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    volume.gain.setValueAtTime(0.15, from);
    volume.gain.exponentialRampToValueAtTime(0.001, from + length);
    oscillator.connect(volume).connect(context.destination);
    oscillator.start(from);
    oscillator.stop(from + length);
  }
}
