/* ============================================================
   shorts.js —— 移动端 Shorts 四向滑动
   手势映射：右 / 下 → 下一个；左 / 上 → 上一个
   横向由原生 scroll-snap 处理，纵向由这里接管并切换到相邻卡片
   ============================================================ */
(function () {
    function init() {
        var track = document.querySelector('.grid-short');
        if (!track) return;

        var startX = 0, startY = 0, tracking = false;

        function currentIndex() {
            var items = Array.prototype.slice.call(track.children);
            if (!items.length) return 0;
            var mid = track.scrollLeft + track.clientWidth / 2;
            var best = 0, bestDist = Infinity;
            items.forEach(function (item, i) {
                var c = item.offsetLeft + item.offsetWidth / 2;
                var d = Math.abs(c - mid);
                if (d < bestDist) { bestDist = d; best = i; }
            });
            return best;
        }

        function go(index) {
            var items = Array.prototype.slice.call(track.children);
            if (index < 0 || index >= items.length) return;
            items[index].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }

        track.addEventListener('touchstart', function (e) {
            if (e.touches.length !== 1) return;
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            tracking = true;
        }, { passive: true });

        track.addEventListener('touchend', function (e) {
            if (!tracking) return;
            tracking = false;
            var t = e.changedTouches[0];
            var dx = t.clientX - startX;
            var dy = t.clientY - startY;
            var i = currentIndex();

            /* 纵向优先判定：上下手势切上一条 / 下一条 */
            if (Math.abs(dy) > Math.abs(dx) * 1.4 && Math.abs(dy) > 48) {
                go(dy > 0 ? i + 1 : i - 1);   /* 下滑 → 下一个；上滑 → 上一个 */
                return;
            }
            /* 横向：右滑 → 下一个；左滑 → 上一个 */
            if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
                go(dx > 0 ? i - 1 : i + 1);
            }
        }, { passive: true });

        /* 键盘/鼠标也能翻 */
        track.addEventListener('wheel', function (e) {
            if (window.innerWidth > 720) return;
            if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
            if (Math.abs(e.deltaY) < 18) return;
            e.preventDefault();
            go(currentIndex() + (e.deltaY > 0 ? 1 : -1));
        }, { passive: false });
    }

    document.addEventListener('DOMContentLoaded', init);
})();
