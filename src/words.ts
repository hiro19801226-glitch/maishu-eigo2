import { THEME_LABELS, type WordFile } from './types';
import { findReleasedWeeks, listWeeks, listWords, type ListedWord } from './weeks';

export type { ListedWord };

export interface ThemeGroup {
  theme: string;
  label: string;
  words: ListedWord[];
}

// data/words/ にファイルを置くだけで読み込まれる
const files = import.meta.glob<WordFile>('../data/words/*.json', { eager: true, import: 'default' });

/** まだ出していない先の週も入れた、すべての単語。新しい週が先頭 */
export const everyWord = listWords(files);

/** 新しい順 */
export const everyWeek = listWeeks(everyWord);

/** 追加した単語を先に確かめられるように、URL に ?all を付けると先の週も出す */
const showEveryWeek = new URLSearchParams(location.search).has('all');

/** 新しい順 */
export const releasedWeeks = showEveryWeek ? everyWeek : findReleasedWeeks(everyWeek);

/** 今までに出した週の単語。新しい週が先頭 */
export const allWords = everyWord.filter((w) => releasedWeeks.includes(w.week));

/** ページを開いたあとに、次の週の月曜日が来たか */
export function hasNewWeek(): boolean {
  return findReleasedWeeks(everyWeek).length > releasedWeeks.length;
}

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
