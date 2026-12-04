/* ============================================================
   config.js —— 全站唯一的内容配置（导航 / 页脚 / 品牌）
   改导航、加导航项、换页脚版权，都只动这个文件
   ============================================================ */
window.LG_SITE = {
    nameZh: '了了了科学',
    nameEn: 'Lelele Science',
    subZh: '科普频道',
    subEn: 'Science channel',
    logo: 'img/logo.svg',                 // 留空则用首字母方块
    home: 'index.html',

    /* 顶栏主导航（顺序即显示顺序，越靠后被移动端优先收起） */
    nav: [
        { zh: '首页', en: 'Home', href: 'index.html' },
        { zh: '横屏视频', en: 'Long', href: 'long.html' },
        { zh: 'Shorts 竖屏', en: 'Shorts', href: 'shorts.html' },
        { zh: '关于', en: 'About', href: 'about.html' }
    ],

    /* 灵动岛展开后的快捷入口 */
    more: [
        { zh: '🏠 首页', en: '🏠 Home', href: 'index.html' },
        { zh: '🎬 横屏', en: '🎬 Long', href: 'long.html' },
        { zh: '📱 Shorts', en: '📱 Shorts', href: 'shorts.html' },
        { zh: 'ℹ️ 关于', en: 'ℹ️ About', href: 'about.html' }
    ],

    /* 页脚：版权 + 一条工作室内部产品入口（LelelePages，已审核通过，仅页脚一行） */
    footerLinks: [
        {
            zh: '想把你的作品发到网上？试试 LelelePages →',
            en: 'Made something? Publish it with LelelePages →',
            href: 'https://pages.leleleling.site?ref=lelele-science',
            ext: true
        }
    ],
    footerBrandZh: '© 2026 了了了岭工作室 · 了了了科学',
    footerBrandEn: '© 2026 Leleleling Studio · Lelele Science',

    repo: 'https://github.com/LelelelingStudio/lelele-science'
};
