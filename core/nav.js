/* ============================================================
   nav.js —— 浮动灵动岛
   规则：顶栏不 fixed；滚出视口后出岛；回到顶部（y<=0）无条件收起
        --lg-morph 驱动透明度 / 模糊 / 缩放
   ============================================================ */
(function () {
    function buildIsland() {
        var site = window.LG_SITE || {};
        var zh = window.LG.lang !== 'en';
        var el = document.createElement('div');
        el.id = 'lgIsland';
        el.className = 'lg-island';
        el.setAttribute('role', 'navigation');
        el.setAttribute('aria-label', zh ? '快捷导航' : 'Quick navigation');

        var logo = site.logo
            ? '<img class="lg-island-logo" src="' + site.logo + '" alt="">'
            : '<a class="lg-island-logo" href="' + (site.home || 'index.html') + '" style="display:inline-flex;align-items:center;justify-content:center;background:var(--primary);color:#fff;font-weight:800">' + (zh ? '了' : 'L') + '</a>';

        var moreHtml = (site.more || []).map(function (m) {
            return '<a class="lg-chip" href="' + m.href + '">' + (zh ? m.zh : m.en) + '</a>';
        }).join('');

        el.innerHTML =
            '<div class="lg-island-row">' +
            logo +
            '<a class="lg-island-title" href="' + (site.home || 'index.html') + '">' +
            '<span class="zh-inline">' + (site.nameZh || '') + '</span>' +
            '<span class="en-inline">' + (site.nameEn || '') + '</span></a>' +
            '<span style="flex:1"></span>' +
            '<button type="button" class="lg-island-btn lg-island-expand" aria-expanded="false" aria-label="' +
            (zh ? '更多' : 'More') + '">⌄</button>' +
            '</div>' +
            '<div class="lg-island-more">' + moreHtml + '</div>';

        document.body.appendChild(el);
        return el;
    }

    var island;
    var SHOW_AT = 240, HIDE_AT = 150;
    var shown = false, lastY = Math.max(0, window.scrollY), ticking = false;

    function applyOn(on) {
        if (on === shown) return;
        shown = on;
        island.classList.toggle('is-on', shown);
        document.body.classList.toggle('lg-island-on', shown);
        if (!shown) {
            island.classList.remove('is-expanded');
            island.style.setProperty('--lg-morph', '0');
        }
    }

    function reset() {
        island.style.setProperty('--lg-blur', '10px');
        island.style.setProperty('--lg-morph', '0');
        island.style.setProperty('--lg-a1', '.92');
        island.style.setProperty('--lg-a2', '.78');
        island.style.setProperty('--lg-a3', '.70');
    }

    function frame() {
        ticking = false;
        var y = Math.max(0, window.scrollY);
        var dy = Math.abs(y - lastY);
        lastY = y;

        // 回到最顶端：无条件复位
        if (y <= 2) { applyOn(false); reset(); return; }

        if (!shown && y > SHOW_AT) applyOn(true);
        else if (shown && y < HIDE_AT) applyOn(false);
        if (!shown) return;

        var morph = Math.max(0, Math.min(1, (y - SHOW_AT) / 220));
        island.style.setProperty('--lg-morph', morph.toFixed(3));
        var speed = dy > 2 ? Math.min(8, dy / 14) : 0;
        island.style.setProperty('--lg-blur', (10 + 12 * morph + speed).toFixed(1) + 'px');
        island.style.setProperty('--lg-a1', (0.92 - 0.50 * morph).toFixed(3));
        island.style.setProperty('--lg-a2', (0.78 - 0.42 * morph).toFixed(3));
        island.style.setProperty('--lg-a3', (0.70 - 0.36 * morph).toFixed(3));
    }

    function recalc() {
        var bar = document.querySelector('.top-bar');
        var h = bar ? bar.getBoundingClientRect().height : 120;
        SHOW_AT = Math.max(90, h - 30);
        HIDE_AT = Math.max(40, SHOW_AT - 90);
    }

    document.addEventListener('DOMContentLoaded', function () {
        island = buildIsland();
        recalc();
        frame();

        island.querySelector('.lg-island-expand').addEventListener('click', function () {
            var on = !island.classList.contains('is-expanded');
            island.classList.toggle('is-expanded', on);
            this.setAttribute('aria-expanded', String(on));
        });

        window.addEventListener('scroll', function () {
            if (!ticking) { ticking = true; requestAnimationFrame(frame); }
        }, { passive: true });
        window.addEventListener('scrollend', frame, { passive: true });
        window.addEventListener('resize', function () { recalc(); frame(); }, { passive: true });
    });
})();
