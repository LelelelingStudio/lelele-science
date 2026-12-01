/* ============================================================
   data.js —— 数据层（纯静态，与页面解耦）
   两层，永不混：
     列表  data/main_video_data.json        瘦索引（列表页 / 首页）
     详情  data/videos/data/<id>.json       完整内容（player.html 按需拉）
   缓存：详情 24h TTL；主表 no-store（有新视频立刻可见）
   想换后端只改 ADAPTER，页面代码不动。
   ============================================================ */
(function () {
    var TTL = 24 * 3600 * 1000;
    var DATA_REV = 'r8';   // 数据结构变更时改这里，强制失效旧缓存
    var LIST_URL = 'data/main_video_data.json';
    var DETAIL_BASE = 'data/videos/data/';
    var SERIES_URL = 'data/series_data.json';

    function readCache(key) {
        try {
            var raw = localStorage.getItem(key);
            if (!raw) return null;
            var obj = JSON.parse(raw);
            if (!obj || !obj.at || Date.now() - obj.at > TTL) return null;
            return obj.data;
        } catch (e) { return null; }
    }
    function writeCache(key, data) {
        try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), data: data })); } catch (e) {}
    }

    var staticAdapter = {
        /* 返回按日期倒序的数组 */
        list: function () {
            return fetch(LIST_URL, { cache: 'no-store' }).then(function (r) {
                if (!r.ok) throw new Error('main_video_data.json ' + r.status);
                return r.json();
            }).then(function (arr) {
                return (Array.isArray(arr) ? arr : []).slice().sort(function (a, b) {
                    return String(b.date || '').localeCompare(String(a.date || ''));
                });
            });
        },
        /* 剧集（文件夹）列表，按日期倒序 */
        series: function () {
            return fetch(SERIES_URL, { cache: 'no-store' }).then(function (r) {
                if (!r.ok) throw new Error('series_data.json ' + r.status);
                return r.json();
            }).then(function (arr) {
                return (Array.isArray(arr) ? arr : []).slice().sort(function (a, b) {
                    return String(b.date || '').localeCompare(String(a.date || ''));
                });
            });
        },
        detail: function (id) {
            var key = 'lg_video_' + DATA_REV + '_' + id;
            var hit = readCache(key);
            if (hit) return Promise.resolve(hit);
            return fetch(DETAIL_BASE + encodeURIComponent(id) + '.json', { cache: 'no-store' })
                .then(function (r) {
                    if (!r.ok) throw new Error('video ' + id + ' ' + r.status);
                    return r.json();
                })
                .then(function (d) { writeCache(key, d); return d; });
        },
        clear: function () {
            try {
                Object.keys(localStorage).forEach(function (k) {
                    if (k.indexOf('lg_video_') === 0) localStorage.removeItem(k);
                });
            } catch (e) {}
        }
    };

    var ADAPTER = staticAdapter;

    window.LG = window.LG || {};
    window.LG.data = ADAPTER;
})();
