/* ============================================================
   topbar.js —— 三段式顶栏（页面里只放一个空 <header data-topbar>）
   导航项来自 config.js；语言切换按钮随 data-lang 高亮
   ============================================================ */
(function () {
    function render() {
        var host = document.querySelector('[data-topbar]');
        if (!host) return;
        var site = window.LG_SITE || {};
        var zh = window.LG.lang !== 'en';

        var nav = (site.nav || []).map(function (n) {
            return '<a class="pill" href="' + n.href + '">' + (zh ? n.zh : n.en) + '</a>';
        }).join('');

        host.innerHTML =
            '<div class="wrap">' +
                '<div class="top-bar-row">' +
                    '<a class="brand" href="' + (site.home || 'index.html') + '">' +
                        (site.logo
                            ? '<img class="brand__logo" src="' + site.logo + '" alt="">'
                            : '<span class="brand__logo">了</span>') +
                        '<span class="brand__text">' +
                            '<span class="brand__name">' +
                                '<span class="zh-inline">' + (site.nameZh || '') + '</span>' +
                                '<span class="en-inline">' + (site.nameEn || '') + '</span>' +
                            '</span>' +
                            '<span class="brand__sub">' +
                                '<span class="zh-inline">' + (site.subZh || '') + '</span>' +
                                '<span class="en-inline">' + (site.subEn || '') + '</span>' +
                            '</span>' +
                        '</span>' +
                    '</a>' +
                    '<span class="spacer"></span>' +
                    '<div class="lang-switch" role="group" aria-label="Language">' +
                        '<button class="lang-btn' + (window.LG.lang !== 'en' ? ' active' : '') + '" data-lang-btn="zh" type="button">中文</button>' +
                        '<button class="lang-btn' + (window.LG.lang === 'en' ? ' active' : '') + '" data-lang-btn="en" type="button">EN</button>' +
                    '</div>' +
                    '<div class="nav-actions">' +
                        nav +
                    '</div>' +
                '</div>' +
            '</div>';

        /* 事件委托：重新渲染后按钮依然可用 */
        if (host.__delegated) return;
        host.__delegated = true;
        host.addEventListener('click', function (e) {
            var btn = e.target.closest && e.target.closest('.lang-btn');
            if (btn) window.LG.setLang(btn.getAttribute('data-lang-btn'));
        });
    }

    render();
    window.addEventListener('langChanged', render);
})();
