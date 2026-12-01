/* 极简离线壳：预缓存内核与入口页，data/ 永远走网络 */
const CACHE = 'lg-science-v13';
const CORE = [
    './', 'index.html', 'long.html', 'shorts.html', 'folder.html', 'about.html',
    'core/tokens.css', 'core/base.css', 'core/nav.css', 'core/video.css',
    'themes/paper.css', 'themes/sky.css',
    'core/config.js', 'core/i18n.js', 'core/topbar.js', 'core/nav.js',
    'core/footer.js', 'core/data.js', 'core/feed.js', 'core/player.js',
    'core/shorts.js', 'core/theme-init.js', 'img/logo.svg', 'img/favicon-32.png', 'img/favicon-192.png', 'img/channel-banner.jpg', 'img/ep01-long.jpg', 'img/ep01-short.jpg', 'img/ep02-long.jpg', 'img/ep02-long-en.jpg', 'img/ep02-short.jpg', 'img/ep02-short-en.jpg'
];

self.addEventListener('install', e => {
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
    e.waitUntil(
        caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', e => {
    if (e.request.method !== 'GET') return;
    const url = new URL(e.request.url);
    if (url.origin !== location.origin) return;
    /* 数据永远走网络，避免列表/详情更新滞后 */
    if (url.pathname.indexOf('/data/') !== -1) return;

    e.respondWith(
        fetch(e.request).then(res => {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
            return res;
        }).catch(() => caches.match(e.request).then(hit => hit || caches.match('index.html')))
    );
});
