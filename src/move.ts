// 前の URL（GitHub Pages）で遊んだ記録を、一度だけ受け取る。渡す側は moved/index.html。
// リンクを作れば誰でも値を入れられるので、正しい形のものだけを使う。
// 記録を読むほかのファイルより先に動くように、main.ts の最初で読み込む。

import type { WordRecord } from './progress';
import { KEYS, load, save } from './storage';
import { everyWord } from './words';

const PREFIX = '#move=';
/** 1つの単語の回数として、ありえる上限 */
const MAX_COUNT = 9999;

const asObject = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : {};

const isCount = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) <= MAX_COUNT;

function asRecord(value: unknown): WordRecord | null {
  const { correct, wrong, lastCorrect } = asObject(value);
  if (!isCount(correct) || !isCount(wrong) || typeof lastCorrect !== 'boolean') return null;
  return { correct, wrong, lastCorrect };
}

/** 同じ単語の記録が両方にあれば、たくさん答えたほうを残す。何度受け取っても結果は同じになる */
function moveProgress(from: unknown) {
  const current = asObject(load(KEYS.progress));
  const merged = { ...current };
  for (const { id } of everyWord) {
    const moved = asRecord(asObject(from)[id]);
    if (!moved) continue;
    const mine = asRecord(current[id]);
    if (!mine || moved.correct + moved.wrong > mine.correct + mine.wrong) merged[id] = moved;
  }
  save(KEYS.progress, merged);
}

function moveMonsters(from: unknown) {
  const current = load(KEYS.monsters);
  const ids = [current, from].flatMap((list): unknown[] => (Array.isArray(list) ? list : []));
  const valid = ids.filter((id) => typeof id === 'string' && /^(week|theme)-[a-z0-9-]{1,20}$/.test(id));
  save(KEYS.monsters, [...new Set(valid)]);
}

function moveSettings(from: unknown) {
  const { sound } = asObject(from);
  if (load(KEYS.settings) === null && typeof sound === 'boolean') save(KEYS.settings, { sound });
}

if (location.hash.startsWith(PREFIX)) {
  try {
    const { progress, monsters, settings } = asObject(
      JSON.parse(decodeURIComponent(location.hash.slice(PREFIX.length))),
    );
    if (progress) moveProgress(progress);
    if (monsters) moveMonsters(monsters);
    if (settings) moveSettings(settings);
  } catch {
    // こわれたリンクは無視して、ふつうに始める
  }
  history.replaceState(null, '', location.pathname + location.search);
}
