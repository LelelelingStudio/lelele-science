/* ============================================================
   footer.js —— 页脚动态注入
   规则：embed 模式（body[data-embed] 或 ?embed=1）不注入
   ============================================================ */
(function () {
    function inject() {
        if (document.body.hasAttribute('data-embed')) return;
        try { if (/[?&]embed=1/.test(location.search)) return; } catch (e) {}
        if (!document.body) return;

        var site = window.LG_SITE || {};
        var zh = window.LG.lang !== 'en';
        var brand = zh ? (site.footerBrandZh || '') : (site.footerBrandEn || '');
        var links = (site.footerLinks || []).map(function (l) {
            var ext = l.ext ? ' target="_blank" rel="noopener"' : '';
            return '<a href="' + l.href + '"' + ext + '>' + (zh ? l.zh : l.en) + '</a>';
        }).join('<span>|</span>');

        var f = document.createElement('footer');
        f.className = 'common-footer';
        f.innerHTML = '<div>' + brand + '</div>' +
            (links ? '<div style="margin-top:8px">' + links + '</div>' : '');
        document.body.appendChild(f);
    }

    document.addEventListener('DOMContentLoaded', inject);
    window.addEventListener('langChanged', function () {
        var old = document.querySelector('.common-footer');
        if (old) old.remove();
        inject();
    });

    /* 离线壳：注册失败静默（file:// 打开时不注册） */
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
        window.addEventListener('load', function () {
            navigator.serviceWorker.register('sw.js').catch(function () {});
        });
    }
})();
