// バトルの計算。体力やレベルは、どれも正解の数だけから決まる。

import { totalCorrect } from './progress';
import type { Session } from './quiz';

/** この数だけ続けて正解するたびに、大ヒットになる */
const COMBO = 3;

/** 最後の問題まで、続けて正解している数 */
export function streak(results: boolean[]): number {
  return results.length - 1 - results.lastIndexOf(false);
}

export function isBigHit(results: boolean[]): boolean {
  const count = streak(results);
  return count > 0 && count % COMBO === 0;
}

/** 正解1つで1、大ヒットなら2 */
function damage(results: boolean[]): number {
  return results.reduce((sum, correct, i) => {
    if (!correct) return sum;
    return sum + (isBigHit(results.slice(0, i + 1)) ? 2 : 1);
  }, 0);
}

/** 7割正解すれば、かならずたおせる */
export function maxHp({ questions }: Session): number {
  return Math.ceil((questions.length * 7) / 10);
}

export function currentHp(session: Session, results = session.results): number {
  return Math.max(0, maxHp(session) - damage(results));
}

export interface Level {
  level: number;
  /** 今のレベルになってから正解した数 */
  done: number;
  /** 次のレベルまでに必要な正解の数 */
  needed: number;
}

/** 上がるほど必要な数が増えるが、30問で止める */
export function getLevel(correct = totalCorrect()): Level {
  let level = 1;
  let done = correct;
  let needed = 5;
  while (done >= needed) {
    done -= needed;
    level += 1;
    needed = Math.min(needed + 2, 30);
  }
  return { level, done, needed };
}
