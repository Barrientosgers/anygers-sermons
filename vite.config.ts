import { defineConfig, loadEnv, type Plugin } from 'vite';

// Content Security Policy (https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP): the phone
// will only run our own scripts and only send requests to our Worker. Added to built pages only,
// because the dev server needs inline code. GitHub Pages cannot send headers, so it is a meta tag.
function securityPolicy(): Plugin {
  let worker = '';
  return {
    name: 'security-policy',
    apply: 'build',
    configResolved(config) {
      const url = loadEnv(config.mode, config.envDir || config.root, 'VITE_').VITE_WORKER_URL;
      worker = url ? new URL(url).origin : '';
    },
    transformIndexHtml: () => [
      {
        tag: 'meta',
        injectTo: 'head-prepend',
        attrs: {
          'http-equiv': 'Content-Security-Policy',
          content: [
            "default-src 'none'",
            "script-src 'self'",
            "style-src 'self'",
            "img-src 'self'",
            `connect-src 'self' ${worker}`.trim(),
            "base-uri 'none'",
            "form-action 'none'",
          ].join('; '),
        },
      },
      { tag: 'meta', attrs: { name: 'referrer', content: 'no-referrer' }, injectTo: 'head' },
    ],
  };
}

export default defineConfig({
  root: 'app',
  plugins: [securityPolicy()],
  // Relative paths so the build also works under a GitHub Pages sub-folder.
  base: './',
  // Lets phones reach the preview through a temporary Cloudflare Quick Tunnel.
  preview: { allowedHosts: ['.trycloudflare.com'] },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: [
        'app/index.html',
        'app/prueba.html',
        'app/envivo.html',
        'app/privacidad.html',
        'app/sermones.html',
        'app/ayuda.html',
      ],
    },
  },
});
