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

/** まだ出していない先の週も入れた、すべての単語。新しい週が先頭 */
export const everyWord: ListedWord[] = Object.entries(files)
  .map(([path, words]) => ({ week: path.slice(path.lastIndexOf('/') + 1, -'.json'.length), words }))
  .sort((a, b) => b.week.localeCompare(a.week))
  .flatMap(({ week, words }) => words.map((word) => ({ ...word, week })));

/** 新しい順 */
export const everyWeek = [...new Set(everyWord.map((w) => w.week))];

/** その週の月曜日の0時（端末の時刻）。1月4日のある週が、その年の第1週 */
export function mondayOf(week: string): Date {
  const [year, number] = week.split('-w').map(Number) as [number, number];
  const daysFromMonday = (new Date(year, 0, 4).getDay() + 6) % 7;
  return new Date(year, 0, 4 - daysFromMonday + (number - 1) * 7);
}

/** 追加した単語を先に確かめられるように、URL に ?all を付けると先の週も出す */
const showEveryWeek = new URLSearchParams(location.search).has('all');

/** 月曜日が来た週。最初の週は、いつでも出す */
function findReleasedWeeks(): string[] {
  const now = new Date();
  return everyWeek.filter((week) => showEveryWeek || week === everyWeek.at(-1) || mondayOf(week) <= now);
}

/** 新しい順 */
export const releasedWeeks = findReleasedWeeks();

/** 今までに出した週の単語。新しい週が先頭 */
export const allWords = everyWord.filter((w) => releasedWeeks.includes(w.week));

/** ページを開いたあとに、次の週の月曜日が来たか */
export function hasNewWeek(): boolean {
  return findReleasedWeeks().length > releasedWeeks.length;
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
