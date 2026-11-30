/* ============================================================
   feed.js —— 视频列表渲染（long.html / shorts.html 共用）
   用法：LGFeed.mount({ el: '#feed', type: 'long' })
   type: 'long' | 'short' | 'all'
   ============================================================ */
(function () {
    function card(it) {
        var en = window.LG.lang === 'en';
        var title = en ? (it.title_en || it.title_zh) : (it.title_zh || it.title_en);
        var isShort = it.type === 'short';
        var a = document.createElement('a');
        a.className = 'card vcard';
        a.href = 'player.html?id=' + encodeURIComponent(it.id) + '&lang=' + window.LG.lang;
        a.innerHTML =
            '<div class="vcard__cover">' +
                (it.cover ? '<img src="' + it.cover + '" alt="" loading="lazy">' : '') +
                (it.duration ? '<span class="duration-badge">' + it.duration + '</span>' : '') +
            '</div>' +
            '<div class="vcard__body">' +
                '<div class="vcard__title">' + title + '</div>' +
                '<div class="vcard__meta">' +
                    '<span class="type-chip' + (isShort ? ' type-chip--short' : '') + '">' +
                        (isShort ? 'Shorts' : 'Long') +
                    '</span>' +
                    '<span class="dot">·</span><span>' + (it.date || '') + '</span>' +
                '</div>' +
            '</div>';
        return a;
    }

    function emptyHtml() {
        return '<div class="empty">' +
            '<span class="zh-inline">这一类还没有视频，去 data/main_video_data.json 加一条即可。</span>' +
            '<span class="en-inline">Nothing here yet — add an entry in data/main_video_data.json.</span>' +
        '</div>';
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

    window.LGFeed = { mount: mount };
})();
