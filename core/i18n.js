/* ============================================================
   i18n.js —— 零框架双语
   规则：html[data-lang] + .zh-inline/.en-inline（CSS 显隐）
        语言来源：?lang= > localStorage > 浏览器语言 > zh
   ============================================================ */
(function () {
    var KEY = 'lg_lang';

    function detect() {
        var q = '';
        try { q = (new URLSearchParams(location.search).get('lang') || '').toLowerCase(); } catch (e) {}
        if (q === 'en' || q === 'zh') return q;
        try {
            var saved = localStorage.getItem(KEY);
            if (saved === 'en' || saved === 'zh') return saved;
        } catch (e) {}
        var nav = (navigator.language || '').toLowerCase();
        return nav.indexOf('zh') === 0 ? 'zh' : 'en';
    }

    var lang = detect();
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('lang', lang === 'zh' ? 'zh-CN' : 'en');

    function applyTitle() {
        var el = document.documentElement;
        var t = lang === 'en' ? el.getAttribute('data-title-en') : el.getAttribute('data-title-zh');
        if (t) document.title = t;
    }

    function syncButtons() {
        Array.prototype.forEach.call(document.querySelectorAll('.lang-btn'), function (b) {
            b.classList.toggle('active', b.getAttribute('data-lang-btn') === lang);
        });
    }

    function applyI18nNodes() {
        Array.prototype.forEach.call(document.querySelectorAll('[data-zh][data-en]'), function (el) {
            el.textContent = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-zh');
        });
    }

    window.LG = window.LG || {};
    window.LG.lang = lang;
    window.LG.t = function (zh, en) { return lang === 'en' ? en : zh; };
    window.LG.setLang = function (next) {
        lang = (next === 'en') ? 'en' : 'zh';
        try { localStorage.setItem(KEY, lang); } catch (e) {}
        document.documentElement.setAttribute('data-lang', lang);
        document.documentElement.setAttribute('lang', lang === 'zh' ? 'zh-CN' : 'en');
        window.LG.lang = lang;
        applyTitle();
        syncButtons();
        applyI18nNodes();
        window.dispatchEvent(new Event('langChanged'));
    };

    document.addEventListener('DOMContentLoaded', function () {
        applyTitle();
        syncButtons();
        applyI18nNodes();
        Array.prototype.forEach.call(document.querySelectorAll('.lang-btn'), function (b) {
            b.addEventListener('click', function () { window.LG.setLang(b.getAttribute('data-lang-btn')); });
        });
    });
})();
