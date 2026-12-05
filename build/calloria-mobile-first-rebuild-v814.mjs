/**
 * CALLORIA / FLOORSHIFT 3D v8.14.0
 * Adds the same mobile-first layout layer to every Vite HTML entry.
 * This plugin deliberately does not rewrite application business logic.
 */
export function calloriaMobileFirstRebuildPluginV814() {
  const cssPath = '/calloria-mobile-first-v814.css';
  const runtimePath = '/calloria-mobile-first-v814.js';
  const marker = 'data-calloria-mobile-first-v814';

  return {
    name: 'calloria-mobile-first-rebuild-v814',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const tags = [];
        if (!html.includes(`${marker}="css"`)) {
          tags.push({
            tag: 'link',
            attrs: {
              rel: 'stylesheet',
              href: cssPath,
              [marker]: 'css'
            },
            injectTo: 'head'
          });
        }
        if (!html.includes(`${marker}="runtime"`)) {
          tags.push({
            tag: 'script',
            attrs: {
              type: 'module',
              src: runtimePath,
              [marker]: 'runtime'
            },
            injectTo: 'body'
          });
        }
        return { html, tags };
      }
    }
  };
}
