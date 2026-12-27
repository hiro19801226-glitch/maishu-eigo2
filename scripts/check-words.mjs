// data/words/ の単語データを検査する（npm run check）。
// エラー：README の決まりに合わない。1件でもあれば失敗で終わる。
// 要確認：間違いかもしれないので、人が見て決める。失敗にはしない。

import { readdirSync, readFileSync } from 'node:fs';
import { Ajv } from 'ajv';
import { KANJI_BY_GRADE } from './kanji-grades.mjs';

const ROOT = new URL('../', import.meta.url);
const WORDS_DIR = new URL('data/words/', ROOT);

const WORDS_PER_FILE = 25;
/** 初回だけ語数が違う */
const WORD_COUNTS = { '2027-w01.json': 100 };

/** { file: リポジトリ直下からのパス, line: 行番号（分かるときだけ）, text: 表示する文 } の並び */
const errors = [];
const warnings = [];

const read = (path) => readFileSync(new URL(path, ROOT), 'utf8');

const schema = JSON.parse(read('data/words.schema.json'));
const validate = new Ajv({ allErrors: true, verbose: true }).compile(schema);

/** その年の ISO 週の数（52 か 53）。1月1日か12月31日が木曜日の年は53週ある */
function weeksInYear(year) {
  const isThursday = (month, day) => new Date(Date.UTC(year, month, day)).getUTCDay() === 4;
  return isThursday(0, 1) || isThursday(11, 31) ? 53 : 52;
}

function checkFileName(name) {
  const match = /^(\d{4})-w(\d{2})\.json$/.exec(name);
  if (!match) return 'ファイル名が YYYY-wNN.json の形ではありません（例: 2027-w02.json）';
  const [year, week] = [Number(match[1]), Number(match[2])];
  const last = weeksInYear(year);
  if (week < 1 || week > last) return `${year}年の週番号は 01〜${last} です`;
  return null;
}

/** JSON Schema のエラーを日本語にする */
function describe({ keyword, params, instancePath, data }) {
  const key = instancePath.split('/')[2];
  const value = JSON.stringify(data);
  switch (keyword) {
    case 'required':
      return `${params.missingProperty} がありません`;
    case 'additionalProperties':
      return `決まりにない項目 ${params.additionalProperty} があります`;
    case 'enum':
      return `${key} の ${value} は使えません（使える値: ${params.allowedValues.join(', ')}）`;
    case 'pattern':
      return `${key} の形が正しくありません: ${value}`;
    case 'minLength':
      return `${key} が空です`;
    case 'minItems':
      return '単語が1つもありません';
    case 'type':
      if (!instancePath) return '全体が [ ] で囲んだ単語の並びになっていません';
      return key ? `${key} が文字列ではありません: ${value}` : '単語が { } の形になっていません';
    default:
      return `${key ?? ''} が正しくありません（${keyword}）`;
  }
}

const JAPANESE = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;
/** 日本語の文字と、全角の英数字・記号・空白 */
const NOT_ENGLISH = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}\u3000-\u303f\uff00-\uffef]/u;

const expectedId = ({ theme, word }) =>
  `${theme}-${word}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

/** 形が正しい単語について、schema では書けない決まりを調べる */
function findErrors(word) {
  const found = [];
  for (const [key, value] of Object.entries(word)) {
    if (value !== value.trim() || /\s{2}|[\n\t]/.test(value)) found.push(`${key} に余分な空白か改行があります`);
    if (value.includes('\ufffd')) found.push(`${key} が文字化けしています`);
  }
  if (word.id !== expectedId(word)) found.push(`id が「テーマ-単語」になっていません（正しくは ${expectedId(word)}）`);
  for (const key of ['meaning_ja', 'example_ja']) {
    if (!JAPANESE.test(word[key])) found.push(`${key} に日本語がありません: ${word[key]}`);
  }
  if (NOT_ENGLISH.test(word.example_en)) found.push(`example_en に日本語か全角文字があります: ${word.example_en}`);
  // クイズは「、」で区切って、意味の重なる選択肢を除いている
  if (/[,，/／;；]/.test(word.meaning_ja)) found.push(`meaning_ja の区切りは「、」にします: ${word.meaning_ja}`);
  return found;
}

/** 例文に単語か、規則的に変化した形（strawberries、running など）があるか */
function isUsedIn(word, sentence) {
  const w = word.toLowerCase();
  const last = w.at(-1);
  const forms = [w, `${w}s`, `${w}es`, `${w}ed`, `${w}d`, `${w}ing`, `${w}${last}ed`, `${w}${last}ing`];
  if (last === 'y') forms.push(`${w.slice(0, -1)}ies`, `${w.slice(0, -1)}ied`);
  if (last === 'e') forms.push(`${w.slice(0, -1)}ing`);
  return new RegExp(`(?<![a-z])(?:${forms.join('|')})(?![a-z])`).test(sentence.toLowerCase());
}

/** その学年帯の子が習い終える学年より、上の学年の漢字を探す */
function findHardKanji(text, gradeBand) {
  const lastGrade = Number(gradeBand.at(-1));
  // 「々」はくり返しの記号なので調べない
  const kanji = new Set(text.match(/(?!々)\p{Script=Han}/gu));
  return [...kanji].flatMap((char) => {
    const grade = KANJI_BY_GRADE.findIndex((list) => list.includes(char)) + 1;
    if (grade === 0) return `${char}（小学校で習わない）`;
    return grade > lastGrade ? `${char}（${grade}年生）` : [];
  });
}

function findWarnings(word) {
  const found = [];
  if (!isUsedIn(word.word, word.example_en)) found.push(`例文に ${word.word} が見当たりません: ${word.example_en}`);
  if (!/^["']?[A-Z].*[.!?]["']?$/.test(word.example_en)) {
    found.push(`example_en が大文字で始まり . ! ? で終わる文になっていません: ${word.example_en}`);
  }
  if (!/[。！？]」?$/.test(word.example_ja)) found.push(`example_ja が 。！？ で終わっていません: ${word.example_ja}`);
  for (const key of ['meaning_ja', 'example_ja']) {
    const hard = findHardKanji(word[key], word.grade_band);
    if (hard.length > 0) {
      found.push(`${key} に ${word.grade_band} 年生には難しい漢字があります（ひらがなにします）: ${hard.join('、')}`);
    }
  }
  return found;
}

/** schema と types.ts のテーマがそろっているか */
function checkThemes() {
  const body = /THEME_LABELS = \{(.*?)\} as const/s.exec(read('src/types.ts'))?.[1];
  const labels = [...(body ?? '').matchAll(/^\s*'?([\w-]+)'?:/gm)].map((m) => m[1]);
  const themes = schema.definitions.word.properties.theme.enum;
  for (const theme of themes.filter((t) => !labels.includes(t))) {
    const text = `src/types.ts: THEME_LABELS にテーマ ${theme} がありません（data/words.schema.json にはあります）`;
    errors.push({ file: 'src/types.ts', text });
  }
  for (const theme of labels.filter((t) => !themes.includes(t))) {
    const text = `data/words.schema.json: theme にテーマ ${theme} がありません（src/types.ts にはあります）`;
    errors.push({ file: 'data/words.schema.json', text });
  }
}

/** 単語ごとの行番号。id の数が単語の数と合わないときは、ずれるので使わない */
function findLines(text, count) {
  const lines = [...text.matchAll(/"id"\s*:/g)].map((m) => text.slice(0, m.index).split('\n').length);
  return lines.length === count ? lines : [];
}

/** GitHub Actions では、PR の該当行に出る形式で表示する */
function print(label, command, { file, line, text }) {
  if (process.env.GITHUB_ACTIONS !== 'true') {
    console.log(`${label}  ${text}`);
    return;
  }
  const escape = (value) => value.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
  const path = escape(file).replaceAll(':', '%3A').replaceAll(',', '%2C');
  console.log(`::${command} file=${path},line=${line ?? 1},title=${label}::${escape(text)}`);
}

checkThemes();

const names = readdirSync(WORDS_DIR)
  .filter((name) => !name.startsWith('.'))
  .sort();
if (names.length === 0) errors.push({ file: 'data/words', text: 'data/words/: ファイルがありません' });
// 前の週までの単語は確認済みなので、要確認は最新の週だけに出す
const latest = names.at(-1);

const seenIds = new Map();
const seenWords = new Map();
let total = 0;

for (const name of names) {
  const file = `data/words/${name}`;
  const fileError = (message) => errors.push({ file, text: `${name}: ${message}` });

  const nameError = checkFileName(name);
  if (nameError) fileError(nameError);

  const source = readFileSync(new URL(name, WORDS_DIR), 'utf8');
  let words;
  try {
    words = JSON.parse(source);
  } catch (error) {
    fileError(`JSON の書式が正しくありません（${error.message}）`);
    continue;
  }

  const lines = Array.isArray(words) ? findLines(source, words.length) : [];
  const at = (index) => {
    const id = words[index]?.id;
    return `${name} ${index + 1}語目${typeof id === 'string' ? `（${id}）` : ''}`;
  };
  const about = (index, message) => ({ file, line: lines[index], text: `${at(index)}: ${message}` });

  validate(words);
  const broken = new Set();
  for (const error of validate.errors ?? []) {
    const index = error.instancePath.split('/')[1];
    if (index === undefined) {
      fileError(describe(error));
    } else {
      broken.add(Number(index));
      errors.push(about(Number(index), describe(error)));
    }
  }
  if (!Array.isArray(words)) continue;
  total += words.length;

  const expected = WORD_COUNTS[name] ?? WORDS_PER_FILE;
  if (words.length !== expected) fileError(`${words.length}語あります（${expected}語にします）`);

  for (const [index, word] of words.entries()) {
    // 重複は、ほかの項目に誤りがある単語でも調べる
    if (typeof word?.id === 'string') {
      if (seenIds.has(word.id)) errors.push(about(index, `id が ${seenIds.get(word.id)} と重複しています`));
      else seenIds.set(word.id, at(index));
    }
    if (broken.has(index)) continue;

    errors.push(...findErrors(word).map((message) => about(index, message)));

    const spelling = word.word.toLowerCase();
    if (name === latest) {
      const same = seenWords.get(spelling);
      if (same && same.id !== word.id) {
        warnings.push(about(index, `同じつづりの単語が ${same.place} にあります`));
      }
      warnings.push(...findWarnings(word).map((message) => about(index, message)));
    }
    if (!seenWords.has(spelling)) seenWords.set(spelling, { id: word.id, place: at(index) });
  }
}

for (const error of errors) print('エラー', 'error', error);
for (const warning of warnings) print('要確認', 'warning', warning);
if (errors.length + warnings.length > 0) console.log('');
console.log(
  `${names.length}ファイル、${total}語を検査しました。エラー ${errors.length}件、要確認 ${warnings.length}件（要確認は最新の ${latest ?? '週'} だけ）`,
);
process.exitCode = errors.length > 0 ? 1 : 0;
