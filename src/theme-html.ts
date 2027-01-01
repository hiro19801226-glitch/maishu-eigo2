// 検索で見つけてもらうための、テーマ別の単語ページ（/words/animals/ など）の HTML。
// ビルドのときに vite.config.ts から使う。単語の部分は、開いたときに theme-page.ts が作り直す。

import { THEME_LABELS, type GradeBand, type Theme } from './types.ts';
import type { ListedWord } from './weeks.ts';

export const SITE_URL = 'https://maishu-eigo.vercel.app/';

export const THEMES = Object.keys(THEME_LABELS) as Theme[];

interface ThemePage {
  heading: string;
  /** そのテーマの単語を使う、きき方と答え方。[英語, 日本語] */
  phrases: [string, string][];
}

const THEME_PAGES: Record<Theme, ThemePage> = {
  animals: {
    heading: '動物の英単語',
    phrases: [
      ['What animal do you like?', 'どんな動物が好きですか。'],
      ['I like dogs.', 'わたしは犬が好きです。'],
    ],
  },
  colors: {
    heading: '色の英単語',
    phrases: [
      ['What color do you like?', '何色が好きですか。'],
      ['I like blue.', 'わたしは青が好きです。'],
    ],
  },
  food: {
    heading: '食べ物の英単語',
    phrases: [
      ['What food do you like?', 'どんな食べ物が好きですか。'],
      ['I like pizza.', 'わたしはピザが好きです。'],
    ],
  },
  body: {
    heading: '体の英単語',
    phrases: [
      ['Touch your head.', '頭をさわってください。'],
      ['Raise your hand.', '手をあげてください。'],
    ],
  },
  family: {
    heading: '家族・友だちの英単語',
    phrases: [
      ['Who is this?', 'この人はだれですか。'],
      ['This is my grandfather.', 'わたしのおじいさんです。'],
    ],
  },
  school: {
    heading: '学校の英単語',
    phrases: [
      ['What subject do you like?', 'どの教科が好きですか。'],
      ['I like music.', 'わたしは音楽が好きです。'],
    ],
  },
  weather: {
    heading: '天気・季節の英単語',
    phrases: [
      ['How is the weather?', '天気はどうですか。'],
      ['It is sunny.', '晴れています。'],
    ],
  },
  numbers: {
    heading: '数字の英単語',
    phrases: [
      ['How many pencils do you have?', 'えんぴつを何本持っていますか。'],
      ['I have five pencils.', '5本持っています。'],
    ],
  },
  days: {
    heading: '曜日の英単語',
    phrases: [
      ['What day is it today?', '今日は何曜日ですか。'],
      ['It is Monday.', '月曜日です。'],
    ],
  },
  sports: {
    heading: 'スポーツの英単語',
    phrases: [
      ['What sport do you like?', 'どんなスポーツが好きですか。'],
      ['I like soccer.', 'わたしはサッカーが好きです。'],
    ],
  },
  actions: {
    heading: '動き（動詞）の英単語',
    phrases: [
      ['Can you swim?', '泳げますか。'],
      ['Yes, I can.', 'はい、泳げます。'],
    ],
  },
};

const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** 単語カードの中身。画面のカード（screens/card.ts）も、これを使う */
export function cardContent(word: ListedWord): string {
  return [
    `<span class="word" lang="en">${escape(word.word)}</span>`,
    `<span class="meaning">${escape(word.meaning_ja)}</span>`,
    `<span class="example-en" lang="en">${escape(word.example_en)}</span>`,
    `<span class="example-ja">${escape(word.example_ja)}</span>`,
    `<span class="tags">${word.grade_band}年・${word.week}</span>`,
  ].join('');
}

/** 練習プリント1枚の行の数 */
export const SHEET_ROWS = 12;

export const gradeName = (grade: GradeBand) => `${grade.replace('-', '・')}年`;
export const gradeTitle = (grade: GradeBand, count: number) => `${gradeName(grade)}（${count}語）`;
export const printTitle = (grade: GradeBand, count: number) =>
  `${gradeName(grade)}のプリント（${Math.ceil(count / SHEET_ROWS)}まい）`;

function createPrintButton(grade: GradeBand, words: ListedWord[]): string {
  const hidden = words.length === 0 ? ' hidden' : '';
  return `<button class="sub-button" type="button" data-print="${grade}"${hidden}>${printTitle(grade, words.length)}</button>`;
}

function createSection(grade: GradeBand, words: ListedWord[]): string {
  const cards = words.map((word) => `<button class="card" type="button">${cardContent(word)}</button>`);
  return `<section data-grade="${grade}"${words.length === 0 ? ' hidden' : ''}>
        <h2 class="theme-title">${gradeTitle(grade, words.length)}</h2>
        <div class="cards">${cards.join('\n')}</div>
      </section>`;
}

/** words は、もう出した週の単語 */
export function createThemeHtml(theme: Theme, words: ListedWord[]): string {
  const { heading, phrases } = THEME_PAGES[theme];
  const own = words.filter((w) => w.theme === theme);
  const [lower, upper] = (['3-4', '5-6'] as const).map((grade) => own.filter((w) => w.grade_band === grade));
  const examples = own.slice(0, 5).map((w) => w.word);
  const description = `${examples.join('、')} など、${heading}を、意味・例文・音声つきで見られます。書いて覚える練習プリント（A4）も無料で印刷できます。小学3〜6年生向け。登録不要で、毎週新しい単語が増えます。`;
  const others = THEMES.filter((t) => t !== theme).map((t) => `<a href="../${t}/">${THEME_LABELS[t]}</a>`);
  return `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#bfe4f8" />
    <meta name="description" content="${escape(description)}" />
    <link rel="canonical" href="${SITE_URL}words/${theme}/" />
    <link rel="icon" href="/icon.svg" type="image/svg+xml" sizes="any" />
    <link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <title>${heading}（小学生向け・音声と無料プリント）｜まいしゅうえいご</title>
  </head>
  <body>
    <header>
      <p class="site-name"><a href="../../">まいしゅうえいご</a></p>
      <h1>${heading}</h1>
    </header>
    <p id="status" role="status"></p>
    <main id="app" data-theme="${theme}">
      <p class="lead">ことばをタップすると、えいごの音が聞こえるよ。</p>
      <a class="main-button" href="../../?theme=${theme}">この単語で モンスターとたたかう</a>
      <h2 class="theme-title">つかってみよう</h2>
      <dl class="phrases">
        ${phrases.map(([en, ja]) => `<dt lang="en">${escape(en)}</dt><dd>${escape(ja)}</dd>`).join('\n        ')}
      </dl>
      <h2 class="theme-title">れんしゅうプリント</h2>
      <p class="lead">なぞって、書いておぼえよう。A4の紙に むりょうで いんさつできるよ。</p>
      <div class="print-buttons">
        ${createPrintButton('3-4', lower!)}
        ${createPrintButton('5-6', upper!)}
      </div>
      ${createSection('3-4', lower!)}
      ${createSection('5-6', upper!)}
      <h2 class="theme-title">ほかのテーマ</h2>
      <nav class="theme-links">${others.join('\n')}</nav>
    </main>
    <script type="module" src="/src/theme-page.ts"></script>
  </body>
</html>
`;
}

export function createSitemap(): string {
  const urls = ['', ...THEMES.map((theme) => `words/${theme}/`)];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${SITE_URL}${url}</loc></url>`).join('\n')}
</urlset>
`;
}
