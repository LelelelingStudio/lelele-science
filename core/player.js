/* ============================================================
   player.js —— player.html 的播放逻辑
   顺序固定：播放器 → 标题 → hook → 完整描述 → 平台切换 → 返回
   数据：data/videos/data/<id>.json（sources 多平台，手动切换兜底）
   ============================================================ */
(function () {
    var PLATFORM_KEY = 'lg_player_platform';
    var root, current = null;

    var PLATFORM_LABEL = {
        youtube: { zh: 'YouTube', en: 'YouTube' },
        bilibili: { zh: 'B站', en: 'Bilibili' },
        douyin: { zh: '抖音', en: 'Douyin' }
    };

    function en() { return window.LG.lang === 'en'; }
    function t(zh, enText) { return en() ? enText : zh; }

    /* --- 把各种写法的 embed 归一化成可用 iframe 地址 --- */
    function normalize(platform, s) {
        var embed = (s && s.embed) || '';
        var url = (s && s.url) || '';
        var p = (platform || '').toLowerCase();

        if (p === 'youtube') {
            /* 没填 embed 时，自动从 url 里抽视频 ID（含 /shorts/ 形式） */
            if (!embed && url) {
                var um = url.match(/[?&]v=([A-Za-z0-9_-]{6,})/)
                    || url.match(/youtu\.be\/([A-Za-z0-9_-]{6,})/)
                    || url.match(/\/shorts\/([A-Za-z0-9_-]{6,})/)
                    || url.match(/\/embed\/([A-Za-z0-9_-]{6,})/)
                    || url.match(/^([A-Za-z0-9_-]{11})$/);
                if (um) embed = um[1];
            }
            if (!embed) return '';
            if (/^https?:\/\//i.test(embed)) {
                if (embed.indexOf('/embed/') !== -1) return embed + (embed.indexOf('?') === -1 ? '?rel=0' : '&rel=0');
                var m = embed.match(/[?&]v=([A-Za-z0-9_-]{6,})/);
                if (m) return 'https://www.youtube.com/embed/' + m[1] + '?rel=0';
                var m2 = embed.match(/youtu\.be\/([A-Za-z0-9_-]{6,})/);
                if (m2) return 'https://www.youtube.com/embed/' + m2[1] + '?rel=0';
                return '';
            }
            /* 纯 video id */
            return 'https://www.youtube.com/embed/' + embed + '?rel=0';
        }

        if (p === 'bilibili') {
            if (!embed && url) {
                var bm = url.match(/\/video\/(BV[0-9A-Za-z]{10})/) || url.match(/(BV[0-9A-Za-z]{10})/);
                if (bm) embed = bm[1];
            }
            if (!embed) return '';
            if (/^https?:\/\//i.test(embed)) return embed;
            /* 纯 BV 号 */
            return 'https://player.bilibili.com/player.html?bvid=' + embed + '&autoplay=0&high_quality=1';
        }

        /* 其它平台（抖音等）通常没有可嵌入播放器 */
        return '';
    }

    function pickSource(d) {
        var all = (d.sources || []).filter(function (s) { return s && s.platform; });
        /* 只保留真能内嵌播放的源；没上传的平台不再出现在切换条里 */
        var sources = all.filter(function (s) { return !!normalize(s.platform, s); });
        if (!sources.length) return { sources: [], active: null };
        var saved = '';
        try { saved = localStorage.getItem(PLATFORM_KEY) || ''; } catch (e) {}
        var active = sources.filter(function (s) { return s.platform === saved; })[0] || sources[0];
        return { sources: sources, active: active };
    }

    function render() {
        var d = current;
        if (!d) return;
        var isShort = d.type === 'short';
        var title = en() ? (d.title_en || d.title_zh) : (d.title_zh || d.title_en);
        var hook = en() ? (d.hook_en || d.hook) : (d.hook || d.hook_en);
        var desc = en() ? (d.full_description_en || d.full_description) : (d.full_description || d.full_description_en);
        var picked = pickSource(d);
        var active = picked.active;
        var embedUrl = active ? normalize(active.platform, active) : '';
        var cover = d.cover || '';
        var typeLabel = isShort ? 'Shorts' : 'Long';
        var backHref = (isShort ? 'shorts.html' : 'long.html') + '?lang=' + window.LG.lang;

        var reason = '';
        if (!active) {
            reason = t('这条视频还没有配置播放源。在 data/videos/data/' + d.id + '.json 的 sources 里补一条即可。',
                       'No source configured yet. Add one under sources in data/videos/data/' + d.id + '.json.');
        } else if (active.platform === 'douyin') {
            reason = t('抖音不支持站内嵌播放，点上面的按钮跳过去看。',
                       'Douyin does not allow embedding — use the button above to open it there.');
        } else {
            reason = t('这个源还没填 embed id。在 sources 里补上视频 ID，就能在本页直接播放。',
                       'This source has no embed id yet. Add the video ID under sources to play it right here.');
        }

        var stage = '';
        if (embedUrl) {
            stage = '<iframe src="' + embedUrl + '" title="' + title + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe>';
        } else {
            var openUrl = (active && active.url) || d.link || '#';
            stage =
                '<div class="player-fallback" style="background-image:url(' + (cover ? "'" + cover + "'" : 'none') + ')">' +
                    '<div style="font-size:2rem">▶</div>' +
                    '<a class="btn" href="' + openUrl + '" target="_blank" rel="noopener">' +
                        t('去 ' + (PLATFORM_LABEL[(active && active.platform) || ''] ? (en() ? PLATFORM_LABEL[active.platform].en : PLATFORM_LABEL[active.platform].zh) : (active ? active.platform : '平台')) + ' 观看',
                          'Open on ' + (active && PLATFORM_LABEL[active.platform] ? PLATFORM_LABEL[active.platform].en : (active ? active.platform : 'platform'))) +
                    '</a>' +
                    '<div class="player-fallback__note">' + reason + '</div>' +
                '</div>';
        }

        var chips = picked.sources.map(function (s) {
            var label = PLATFORM_LABEL[s.platform] ? (en() ? PLATFORM_LABEL[s.platform].en : PLATFORM_LABEL[s.platform].zh) : s.platform;
            var on = active && s.platform === active.platform;
            return '<button type="button" class="chip' + (on ? ' is-on' : '') + '" data-platform="' + s.platform + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + label + '</button>';
        }).join('');

        var chipsHtml = chips
            ? '<div class="player-sources"><span class="label">' + t('打不开？换个源：', 'Trouble playing? Switch:') + '</span>' + chips + '</div>'
            : '';

        root.innerHTML =
            '<div class="player-stage' + (isShort ? ' is-short' : '') + '"' +
                (cover ? ' style="background-image:url(\'' + cover + '\');background-size:cover;background-position:center"' : '') + '>' +
                stage + '</div>' +
            '<h1 class="player-title">' + title + '</h1>' +
            '<div class="detail-meta">' +
                '<span class="type-chip' + (isShort ? ' type-chip--short' : '') + '">' + typeLabel + '</span>' +
                (d.date ? '<span class="dot">·</span><span>' + d.date + '</span>' : '') +
                (d.duration ? '<span class="dot">·</span><span>' + d.duration + '</span>' : '') +
            '</div>' +
            (hook ? '<div class="player-hook">' + hook + '</div>' : '') +
            (desc ? '<div class="player-desc">' + desc + '</div>' : '') +
            chipsHtml +
            '<div class="player-foot">' +
                '<a class="btn btn--ghost" href="' + backHref + '">← ' + t('返回列表', 'Back to list') + '</a>' +
                (active && active.url ? '<a class="btn" href="' + active.url + '" target="_blank" rel="noopener">' + t('在原平台打开 ↗', 'Open on platform ↗') + '</a>' : '') +
            '</div>';
    }

    function fail(zh, enText) {
        root.innerHTML =
            '<div class="empty" style="margin-top:40px">' +
                '<div style="font-size:1.6rem;margin-bottom:10px">🔍</div>' +
                '<div><span class="zh-inline">' + zh + '</span><span class="en-inline">' + enText + '</span></div>' +
                '<div style="margin-top:20px"><a class="btn" href="long.html?lang=' + window.LG.lang + '">' +
                    '<span class="zh-inline">去看横屏视频</span><span class="en-inline">Browse long videos</span></a></div>' +
            '</div>';
    }

    function boot() {
        root = document.getElementById('playerRoot');
        if (!root) return;

        var p = new URLSearchParams(location.search);
        var id = (p.get('id') || '').trim();
        if (!id) { fail('地址里少了 id 参数，比如 player.html?id=xxx', 'Missing id, e.g. player.html?id=xxx'); return; }

        window.LG.data.detail(id).then(function (d) {
            current = d;
            var title = en() ? (d.title_en || d.title_zh) : (d.title_zh || d.title_en);
            if (title) document.title = title + ' · ' + (window.LG_SITE ? (en() ? window.LG_SITE.nameEn : window.LG_SITE.nameZh) : '');
            render();
        }).catch(function () {
            /* 详情缺失时，用主索引的粗略信息兜底 */
            window.LG.data.list().then(function (list) {
                var hit = list.filter(function (x) { return x.id === id; })[0];
                if (hit) {
                    current = hit;
                    if (hit.title_zh) document.title = (en() ? (hit.title_en || hit.title_zh) : hit.title_zh);
                    render();
                } else {
                    fail('没找到这条视频（id=' + id + '）', 'No video found for id=' + id);
                }
            }).catch(function () {
                fail('没找到这条视频（id=' + id + '）', 'No video found for id=' + id);
            });
        });

        /* 平台切换：记忆到 localStorage */
        root.addEventListener('click', function (e) {
            var btn = e.target.closest && e.target.closest('[data-platform]');
            if (!btn || !current) return;
            var platform = btn.getAttribute('data-platform');
            try { localStorage.setItem(PLATFORM_KEY, platform); } catch (err) {}
            var sources = (current.sources || []);
            var picked = sources.filter(function (s) { return s.platform === platform; })[0];
            if (picked) { current.__active = picked; }
            /* 直接置顶为第一选择后重渲染 */
            if (picked) {
                var rest = sources.filter(function (s) { return s.platform !== platform; });
                current.sources = [picked].concat(rest);
            }
            render();
        });

        window.addEventListener('langChanged', function () { if (current) render(); });
    }

    document.addEventListener('DOMContentLoaded', boot);
})();
