// Network-only service worker: offline fallback contains no workspace data.
// Requests for authentication, APIs, scripts and static assets use the browser normally.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate' || new URL(request.url).origin !== self.location.origin) return;
  // Do not intercept sign-in callbacks or private API routes.
  const path = new URL(request.url).pathname;
  const base = new URL(self.registration.scope).pathname;
  if (path !== base && path !== base+'index.html') return;
  event.respondWith(fetch(request,{cache:'no-store'}).catch(() => new Response(
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>My Work Space</title><style>body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#151318;color:#fff;font:16px system-ui,sans-serif}main{max-width:420px;padding:24px}h1{font-size:1.6rem}a{display:inline-block;padding:10px 18px;background:#f1c6b7;color:#261915;border-radius:12px;text-decoration:none}</style><main><h1>❤️‍🔥 My Work Space</h1><p>You are offline. Reconnect to open your private workspace and update your progress.</p><a href="./">Try again</a></main></html>',
    {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})));
});
