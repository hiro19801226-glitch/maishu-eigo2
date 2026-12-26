import { defineConfig } from 'vite';

export default defineConfig({
  // サブパス配下に置いても動くように相対パスで出力する
  base: './',
  build: { target: 'es2022' },
});
