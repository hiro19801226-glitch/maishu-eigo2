import { THEME_LABELS, type Word, type WordFile } from './types';

export interface ListedWord extends Word {
  /** ファイル名から取った週（例: 2027-w01） */
  week: string;
}

export interface ThemeGroup {
  theme: string;
  label: string;
  words: ListedWord[];
}

// data/words/ にファイルを置くだけで読み込まれる
const files = import.meta.glob<WordFile>('../data/words/*.json', { eager: true, import: 'default' });

/** 新しい週が先頭 */
export const allWords: ListedWord[] = Object.entries(files)
  .map(([path, words]) => ({ week: path.slice(path.lastIndexOf('/') + 1, -'.json'.length), words }))
  .sort((a, b) => b.week.localeCompare(a.week))
  .flatMap(({ week, words }) => words.map((word) => ({ ...word, week })));

export function groupByTheme(words: ListedWord[]): ThemeGroup[] {
  const groups = new Map<string, ThemeGroup>(
    Object.entries(THEME_LABELS).map(([theme, label]) => [theme, { theme, label, words: [] }]),
  );
  for (const word of words) {
    // 未登録のテーマ（つづり間違いなど）も、見落とさないようにそのままの名前で末尾に出す
    const group = groups.get(word.theme) ?? { theme: word.theme, label: word.theme, words: [] };
    group.words.push(word);
    groups.set(word.theme, group);
  }
  return [...groups.values()].filter((group) => group.words.length > 0);
}
