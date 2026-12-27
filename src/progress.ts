// 学習記録。この端末の localStorage だけに保存し、どこにも送らない。

import { load, save } from './storage';

const KEY = 'maishu-eigo:progress:v1';

export interface WordRecord {
  correct: number;
  wrong: number;
  /** 最後に答えたときに正解したか */
  lastCorrect: boolean;
}

type Progress = Record<string, WordRecord>;

const saved = load(KEY);
let progress: Progress = saved && typeof saved === 'object' && !Array.isArray(saved) ? (saved as Progress) : {};

export function getRecord(id: string): WordRecord | undefined {
  return Object.hasOwn(progress, id) ? progress[id] : undefined;
}

/** これまでに正解した回数の合計。レベルのもとになる */
export function totalCorrect(): number {
  return Object.values(progress).reduce((sum, record) => sum + (Number(record?.correct) || 0), 0);
}

export function recordAnswer(id: string, correct: boolean) {
  const before = getRecord(id);
  progress = {
    ...progress,
    [id]: {
      correct: (before?.correct ?? 0) + (correct ? 1 : 0),
      wrong: (before?.wrong ?? 0) + (correct ? 0 : 1),
      lastCorrect: correct,
    },
  };
  save(KEY, progress);
}
