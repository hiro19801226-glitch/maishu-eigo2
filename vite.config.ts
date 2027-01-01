import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { createSitemap, createThemeHtml, THEMES } from './src/theme-html.ts';
import { findReleasedWeeks, listWeeks, listWords } from './src/weeks.ts';

/** data/words/ の単語から、テーマ別のページ（/words/animals/ など）とサイトマップを作る */
function themePages(): Plugin {
  const root = import.meta.dirname;
  const pages = new Map(THEMES.map((theme) => [resolve(root, 'words', theme, 'index.html'), theme]));

  function createPage(path: string): string | undefined {
    const theme = pages.get(path);
    if (!theme) return undefined;
    const dir = resolve(root, 'data/words');
    const names = readdirSync(dir).filter((name) => name.endsWith('.json'));
    const files = names.map((name) => [name, JSON.parse(readFileSync(resolve(dir, name), 'utf8'))]);
    const words = listWords(Object.fromEntries(files.map(([name, content]) => [`/${name}`, content])));
    const weeks = findReleasedWeeks(listWeeks(words));
    return createThemeHtml(theme, words.filter((w) => weeks.includes(w.week)));
  }

  return {
    name: 'theme-pages',
    config: () => ({
      build: {
        rolldownOptions: {
          input: [resolve(root, 'index.html'), ...pages.keys()],
          // ページどうしで共有するファイルが先に動くと、move.ts が記録を受け取る前に、ずかんを読んでしまう
          output: { strictExecutionOrder: true },
        },
      },
    }),
    resolveId: (id) => (pages.has(id) ? id : undefined),
    load: (id) => createPage(id),
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: createSitemap() });
      // 英単語の字と見出しの字は、ライセンス文と一緒に配る決まりになっている
      const licenses = ['node_modules/@fontsource/edu-sa-beginner/LICENSE', 'src/fonts/rocknroll-one-LICENSE.txt'];
      const source = licenses.map((path) => readFileSync(resolve(root, path), 'utf8')).join('\n\n');
      this.emitFile({ type: 'asset', fileName: 'font-license.txt', source });
    },
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const url = new URL(request.url ?? '/', 'http://localhost').pathname;
        const html = createPage(resolve(root, `.${url}`, 'index.html'));
        if (html === undefined) return next();
        response.setHeader('Content-Type', 'text/html');
        response.end(await server.transformIndexHtml(url, html));
      });
    },
  };
}

export default defineConfig({
  // サブパス配下に置いても動くように相対パスで出力する
  base: './',
  build: { target: 'es2022' },
  plugins: [themePages()],
});
