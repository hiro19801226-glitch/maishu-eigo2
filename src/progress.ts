// 学習記録。この端末の localStorage だけに保存し、どこにも送らない。

const KEY = 'maishu-eigo:progress:v1';

export interface WordRecord {
  correct: number;
  wrong: number;
  /** 最後に答えたときに正解したか */
  lastCorrect: boolean;
}

type Progress = Record<string, WordRecord>;

function load(): Progress {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    if (data && typeof data === 'object' && !Array.isArray(data)) return data as Progress;
  } catch {
    // 保存が禁止されている、または記録が壊れているときは、記録なしとして続ける
  }
  return {};
}

let progress = load();

export function getRecord(id: string): WordRecord | undefined {
  return Object.hasOwn(progress, id) ? progress[id] : undefined;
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
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // 保存できない端末でも、ページを開いている間は記録を使える
  }
}
