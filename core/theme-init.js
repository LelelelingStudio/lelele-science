/* 首屏防闪：在 <head> 里同步执行，先定语言与主题，再渲染页面 */
(function () {
    try {
        var q = new URLSearchParams(location.search).get('lang');
        var lang = (q === 'en' || q === 'zh') ? q : (localStorage.getItem('lg_lang') || '');
        if (!lang) lang = (navigator.language || '').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en';
        document.documentElement.setAttribute('data-lang', lang);
    } catch (e) {}
})();
