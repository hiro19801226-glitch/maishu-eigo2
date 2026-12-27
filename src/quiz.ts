import type { Monster } from './monsters';
import type { GradeBand } from './types';
import type { ListedWord } from './words';

/** 1回の問題数 */
export const ROUND_SIZE = 10;
const CHOICE_COUNT = 4;

export interface Selection {
  grade: GradeBand | 'all';
  theme: string;
}

export interface Question {
  word: ListedWord;
  /** word を含む選択肢 */
  choices: ListedWord[];
}

export interface Session {
  questions: Question[];
  /** たたかう相手。まちがえた単語のとっくんでは null */
  monster: Monster | null;
  /** 答えた問題の正誤。長さが、次に出す問題の番号になる */
  results: boolean[];
}

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

export function filterWords(words: ListedWord[], { grade, theme }: Selection): ListedWord[] {
  return words.filter(
    (w) => (grade === 'all' || w.grade_band === grade) && (theme === 'all' || w.theme === theme),
  );
}

/**
 * 出題する単語を選ぶ。まちがえたままの単語を半分まで入れ、残りはまだ答えていない単語
 * （新しい週が先）を使う。それでも足りなければ、残りのまちがえた単語、正解した単語の順に足す。
 * lastCorrect は、最後の正誤（まだ答えていなければ undefined）を返す。
 */
export function pickWords(
  pool: ListedWord[],
  lastCorrect: (id: string) => boolean | undefined,
): ListedWord[] {
  const shuffled = shuffle(pool);
  const missed = shuffled.filter((w) => lastCorrect(w.id) === false);
  const fresh = shuffled
    .filter((w) => lastCorrect(w.id) === undefined)
    .sort((a, b) => b.week.localeCompare(a.week));
  const known = shuffled.filter((w) => lastCorrect(w.id) === true);
  const half = ROUND_SIZE / 2;
  return [...missed.slice(0, half), ...fresh, ...missed.slice(half), ...known].slice(0, ROUND_SIZE);
}

/** 「とぶ、ジャンプする」と「とぶ」のように、意味が一部でも重なるか */
function sharesMeaning(a: ListedWord, b: ListedWord): boolean {
  const meanings = a.meaning_ja.split('、');
  return b.meaning_ja.split('、').some((m) => meanings.includes(m));
}

/** まちがいの選択肢は、同じテーマ、同じ学年の単語を優先する */
function createQuestion(word: ListedWord, allWords: ListedWord[]): Question {
  const distance = (w: ListedWord) =>
    (w.theme === word.theme ? 0 : 2) + (w.grade_band === word.grade_band ? 0 : 1);
  const choices = [word];
  for (const candidate of shuffle(allWords).sort((a, b) => distance(a) - distance(b))) {
    if (choices.length === CHOICE_COUNT) break;
    if (!choices.some((chosen) => sharesMeaning(chosen, candidate))) choices.push(candidate);
  }
  return { word, choices: shuffle(choices) };
}

export function createSession(
  words: ListedWord[],
  allWords: ListedWord[],
  monster: Monster | null,
): Session {
  return { questions: shuffle(words).map((w) => createQuestion(w, allWords)), monster, results: [] };
}

export function missedWords({ questions, results }: Session): ListedWord[] {
  return questions.filter((_, i) => results[i] === false).map((q) => q.word);
}
