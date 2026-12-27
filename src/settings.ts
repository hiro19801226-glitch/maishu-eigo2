// ホームで選んだこと。効果音の設定だけは、次に開いたときも同じにする。

import type { Selection } from './quiz';
import { load, save } from './storage';

const KEY = 'maishu-eigo:settings:v1';

interface Settings extends Selection {
  /** 効果音を鳴らすか。英語の読み上げには関係しない */
  sound: boolean;
}

const saved = (load(KEY) ?? {}) as { sound?: unknown };

export const settings: Readonly<Settings> = {
  grade: '3-4',
  theme: 'all',
  sound: saved.sound !== false,
};

export function changeSettings(changes: Partial<Settings>) {
  Object.assign(settings, changes);
  save(KEY, { sound: settings.sound });
}
