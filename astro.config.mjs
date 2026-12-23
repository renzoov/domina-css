// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://domina-css.pages.dev',
  integrations: [mdx()],
  devToolbar: { enabled: false },
  // El código lo colorea src/util/resaltar.ts, igual en la página y en los ejercicios
  markdown: { syntaxHighlight: false },
  // Un archivo por página: Cloudflare Pages lo sirve sin redirigir antes a la versión con barra final
  build: { format: 'file' },
  trailingSlash: 'never',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  vite: { server: { watch: { ignored: ['**/docs/bocetos/**'] } } },
});
