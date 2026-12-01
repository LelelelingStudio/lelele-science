/* ============================================================
   feed.js —— 视频列表渲染（long.html / shorts.html 共用）
   用法：LGFeed.mount({ el: '#feed', type: 'long' })
   type: 'long' | 'short' | 'all'
   ============================================================ */
(function () {
    function seriesNum(id) {
        var m = /^ep(\d+)/i.exec(id || '');
        return m ? 'EP' + m[1] : '';
    }

    function card(it) {
        var en = window.LG.lang === 'en';
        var title = en ? (it.title_en || it.title_zh) : (it.title_zh || it.title_en);
        var isShort = it.type === 'short';
        var num = it.series ? seriesNum(it.series) : '';
        var a = document.createElement('a');
        a.className = 'card vcard';
        a.href = 'player.html?id=' + encodeURIComponent(it.id) + '&lang=' + window.LG.lang;
        a.innerHTML =
            '<div class="vcard__cover">' +
                (it.cover ? '<img src="' + it.cover + '" alt="" loading="lazy" decoding="async">' : '') +
                (it.duration ? '<span class="duration-badge">' + it.duration + '</span>' : '') +
            '</div>' +
            '<div class="vcard__body">' +
                '<div class="vcard__title">' + title + '</div>' +
                '<div class="vcard__meta">' +
                    '<span class="type-chip' + (isShort ? ' type-chip--short' : '') + '">' +
                        (isShort ? 'Shorts' : 'Long') +
                    '</span>' +
                    (num ? '<span class="dot">·</span><span class="series-chip">' + num + '</span>' : '') +
                    (it.lang ? '<span class="lang-chip lang-chip--' + it.lang + '">' + it.lang.toUpperCase() + '</span>' : '') +
                    '<span class="dot">·</span><span>' + (it.date || '') + '</span>' +
                '</div>' +
            '</div>';
        return a;
    }

    /* ---------- 剧集文件夹卡片 ---------- */
    function folderCard(s, count) {
        var en = window.LG.lang === 'en';
        var title = en ? (s.title_en || s.title_zh) : (s.title_zh || s.title_en);
        var sub = en ? (s.sub_en || s.sub_zh) : (s.sub_zh || s.sub_en);
        var cover = en ? (s.cover_en || s.cover) : (s.cover || s.cover_en);
        var a = document.createElement('a');
        a.className = 'card folder';
        a.href = 'folder.html?ep=' + encodeURIComponent(s.id) + '&lang=' + window.LG.lang;
        a.innerHTML =
            '<div class="folder__cover">' +
                (cover ? '<img src="' + cover + '" alt="" loading="lazy" decoding="async">' : '') +
                '<span class="folder__count">' + count + (en ? ' videos' : ' 条') + '</span>' +
            '</div>' +
            '<div class="folder__body">' +
                '<div class="folder__num">' + (s.num || seriesNum(s.id)) + '</div>' +
                '<div class="folder__title">' + title + '</div>' +
                '<div class="folder__sub">' + sub + '</div>' +
            '</div>';
        return a;
    }

    function mountSeries(opts) {
        var el = typeof opts.el === 'string' ? document.querySelector(opts.el) : opts.el;
        if (!el) return;

        function render() {
            el.innerHTML = '';
            Promise.all([window.LG.data.series(), window.LG.data.list()]).then(function (res) {
                var series = res[0], list = res[1];
                var counts = {};
                list.forEach(function (v) { if (v.series) counts[v.series] = (counts[v.series] || 0) + 1; });
                var rows = series.filter(function (s) { return counts[s.id]; });
                if (opts.limit) rows = rows.slice(0, opts.limit);
                if (!rows.length) { el.innerHTML = emptyHtml(); return; }
                rows.forEach(function (s) { el.appendChild(folderCard(s, counts[s.id])); });
            }).catch(function () {
                el.innerHTML = '<div class="empty">' +
                    '<span class="zh-inline">剧集数据加载失败：检查 data/series_data.json</span>' +
                    '<span class="en-inline">Failed to load data/series_data.json</span>' +
                '</div>';
            });
        }

        render();
        window.addEventListener('langChanged', render);
    }

    /* ---------- 文件夹页：某一期的全部视频，当前语言的排前面 ---------- */
    function mountFolder(opts) {
        var el = typeof opts.el === 'string' ? document.querySelector(opts.el) : opts.el;
        if (!el) return;
        var ep = opts.ep;

        function render() {
            el.innerHTML = '';
            Promise.all([window.LG.data.series(), window.LG.data.list()]).then(function (res) {
                var series = res[0], list = res[1];
                var meta = series.filter(function (s) { return s.id === ep; })[0] || { id: ep };
                var lang = window.LG.lang;
                var rows = list.filter(function (v) { return v.series === ep; });
                rows.sort(function (a, b) {
                    var la = a.lang === lang ? 0 : 1, lb = b.lang === lang ? 0 : 1;
                    if (la !== lb) return la - lb;
                    var ta = a.type === 'long' ? 0 : 1, tb = b.type === 'long' ? 0 : 1;
                    if (ta !== tb) return ta - tb;
                    return String(b.date || '').localeCompare(String(a.date || ''));
                });
                if (opts.onMeta) opts.onMeta(meta, rows.length);
                if (!rows.length) { el.innerHTML = emptyHtml(); return; }
                var en = window.LG.lang === 'en';
                [['long', en ? 'Long videos' : '横屏长视频'], ['short', en ? 'Shorts' : 'Shorts 竖屏']]
                    .forEach(function (pair) {
                        var sub = rows.filter(function (v) { return v.type === pair[0]; });
                        if (!sub.length) return;
                        var head = document.createElement('div');
                        head.className = 'folder-section';
                        head.innerHTML = '<h2>' + pair[1] + '</h2><span>' + sub.length + (en ? '' : ' 条') + '</span>';
                        var grid = document.createElement('div');
                        grid.className = pair[0] === 'long' ? 'grid-long' : 'grid-short';
                        sub.forEach(function (it) { grid.appendChild(card(it)); });
                        el.appendChild(head);
                        el.appendChild(grid);
                    });
            }).catch(function () {
                el.innerHTML = '<div class="empty">' +
                    '<span class="zh-inline">数据加载失败：检查 data/main_video_data.json</span>' +
                    '<span class="en-inline">Failed to load data/main_video_data.json</span>' +
                '</div>';
            });
        }

        render();
        window.addEventListener('langChanged', render);
    }

    function emptyHtml() {
        return '<div class="empty">' +
            '<span class="zh-inline">这一类还没有视频，去 data/main_video_data.json 加一条即可。</span>' +
            '<span class="en-inline">Nothing here yet — add an entry in data/main_video_data.json.</span>' +
        '</div>';
    }

    /* ---------- 最新上线：只出一条，当前语言的优先 ---------- */
    function pickLatest(list) {
        var cur = window.LG.lang;
        var sorted = list.slice().sort(function (a, b) {
            return String(b.date || '').localeCompare(String(a.date || ''));
        });
        var same = sorted.filter(function (v) { return v.lang === cur; });
        return same[0] || sorted[0] || null;
    }

    function mountLatest(opts) {
        var el = typeof opts.el === 'string' ? document.querySelector(opts.el) : opts.el;
        if (!el) return;
        function render() {
            el.innerHTML = '';
            window.LG.data.list().then(function (list) {
                var it = pickLatest(list);
                if (!it) { el.innerHTML = emptyHtml(); return; }
                el.appendChild(card(it));
            }).catch(function () { el.innerHTML = emptyHtml(); });
        }
        render();
        window.addEventListener('langChanged', render);
    }

    /* ---------- 精选：随机 2-3 条，同一期同语言的长/短不同时出现 ---------- */
    function pickRandom(list, count) {
        var cur = window.LG.lang;
        var pool = list.filter(function (v) { return v.lang === cur; });
        if (pool.length < count) {
            list.forEach(function (v) { if (v.lang !== cur) pool.push(v); });
        }
        /* 打乱 */
        pool = pool.slice();
        for (var i = pool.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
        }
        var seen = {}, out = [];
        pool.forEach(function (v) {
            if (out.length >= count) return;
            /* 去重键：同一期 + 同一语言 → 只留一条（此前先遇到的那条） */
            var key = (v.series || v.id) + '|' + (v.lang || '');
            if (seen[key]) return;
            seen[key] = 1;
            out.push(v);
        });
        return out;
    }

    function mountPicks(opts) {
        var el = typeof opts.el === 'string' ? document.querySelector(opts.el) : opts.el;
        if (!el) return;
        var count = opts.count || 3;
        function render() {
            el.innerHTML = '';
            window.LG.data.list().then(function (list) {
                var rows = pickRandom(list, count);
                if (!rows.length) { el.innerHTML = emptyHtml(); return; }
                rows.forEach(function (it) { el.appendChild(card(it)); });
            }).catch(function () { el.innerHTML = emptyHtml(); });
        }
        render();
        /* 只在首次进入时抽一次，切语言才重抽，避免每次刷新都跳 */
        window.addEventListener('langChanged', render);
    }

    function mount(opts) {
        var el = typeof opts.el === 'string' ? document.querySelector(opts.el) : opts.el;
        if (!el) return;
        var type = opts.type || 'all';

        function render() {
            el.innerHTML = '';
            window.LG.data.list().then(function (list) {
                var rows = type === 'all'
                    ? list
                    : list.filter(function (x) { return x.type === type; });
                if (opts.featured) {
                    var picked = rows.filter(function (x) { return x.featured; });
                    rows = picked.length ? picked : rows;
                }
                /* 列表统一口径：新的在前；同一天的，当前语言在前 */
                var cur = window.LG.lang;
                rows = rows.slice().sort(function (a, b) {
                    var d = String(b.date || '').localeCompare(String(a.date || ''));
                    if (d) return d;
                    var la = a.lang === cur ? 0 : 1, lb = b.lang === cur ? 0 : 1;
                    return la - lb;
                });
                if (opts.limit) rows = rows.slice(0, opts.limit);
                if (!rows.length) { el.innerHTML = emptyHtml(); return; }
                rows.forEach(function (it) { el.appendChild(card(it)); });
            }).catch(function () {
                el.innerHTML = '<div class="empty">' +
                    '<span class="zh-inline">数据加载失败：检查 data/main_video_data.json</span>' +
                    '<span class="en-inline">Failed to load data/main_video_data.json</span>' +
                '</div>';
            });
        }

        render();
        window.addEventListener('langChanged', render);
    }

    window.LGFeed = { mount: mount, mountSeries: mountSeries, mountFolder: mountFolder, mountLatest: mountLatest, mountPicks: mountPicks, seriesNum: seriesNum };
})();
