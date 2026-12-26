// 単語データの型。data/words.schema.json と対応しているので、変更するときは両方そろえる。

/** テーマと画面での表示名 */
export const THEME_LABELS = {
  animals: 'どうぶつ',
  colors: '色',
} as const;

export type Theme = keyof typeof THEME_LABELS;

/** 対象学年。3-4 = 小学3・4年、5-6 = 小学5・6年 */
export type GradeBand = '3-4' | '5-6';

export interface Word {
  /** 「テーマ-単語」の形。学習記録のキーになるので、公開後は変えない */
  id: string;
  word: string;
  meaning_ja: string;
  theme: Theme;
  grade_band: GradeBand;
  /** word をそのままの形で含む例文 */
  example_en: string;
  example_ja: string;
}

/** data/words/YYYY-wNN.json の中身 */
export interface WordFile {
  $schema?: string;
  words: Word[];
}
