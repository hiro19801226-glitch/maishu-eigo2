import type { Word, WordFile } from './types';

export interface Week {
  /** ファイル名から取った週（例: 2027-w01） */
  week: string;
  words: Word[];
}

// data/words/ にファイルを置くだけで読み込まれる
const files = import.meta.glob<WordFile>('../data/words/*.json', { eager: true, import: 'default' });

/** 新しい週が先頭 */
export const weeks: Week[] = Object.entries(files)
  .map(([path, file]) => ({
    week: path.slice(path.lastIndexOf('/') + 1, -'.json'.length),
    words: file.words,
  }))
  .sort((a, b) => b.week.localeCompare(a.week));
