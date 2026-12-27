// 週ごとの単語ファイルの並べ方と、出す日の決まり。画面と、テーマ別のページを作るビルドの両方で使う。

import type { Word, WordFile } from './types.ts';

export interface ListedWord extends Word {
  /** ファイル名から取った週（例: 2027-w01） */
  week: string;
}

/** { ファイルのパス: 中身 } を、新しい週が先頭の1つの並びにする */
export function listWords(files: Record<string, WordFile>): ListedWord[] {
  return Object.entries(files)
    .map(([path, words]) => ({ week: path.slice(path.lastIndexOf('/') + 1, -'.json'.length), words }))
    .sort((a, b) => b.week.localeCompare(a.week))
    .flatMap(({ week, words }) => words.map((word) => ({ ...word, week })));
}

/** 新しい順 */
export function listWeeks(words: ListedWord[]): string[] {
  return [...new Set(words.map((w) => w.week))];
}

/** その週の月曜日の0時（端末の時刻）。1月4日のある週が、その年の第1週 */
export function mondayOf(week: string): Date {
  const [year, number] = week.split('-w').map(Number) as [number, number];
  const daysFromMonday = (new Date(year, 0, 4).getDay() + 6) % 7;
  return new Date(year, 0, 4 - daysFromMonday + (number - 1) * 7);
}

/** 月曜日が来た週。最初の週は、いつでも出す */
export function findReleasedWeeks(weeks: string[]): string[] {
  const now = new Date();
  return weeks.filter((week) => week === weeks.at(-1) || mondayOf(week) <= now);
}
