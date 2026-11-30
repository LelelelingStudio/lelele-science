# 了了了科学 · Lelele Science

`science.leleleling.site` 的纯静态站点。零构建、零依赖，推到 GitHub Pages 直接跑。

## 结构

```
index.html          首页（星空深色主题，整幅 Banner 首屏 + 精选）
long.html           横屏长视频列表（16:9，桌面两列）
shorts.html         Shorts 竖屏列表（9:16，移动端四向滑动）
player.html         播放页（读 ?id= 拉详情，多平台源手动切换）
about.html          关于页
404.html            404

core/               内核（所有页面共用）
  tokens.css        设计变量（改颜色只改这里）
  base.css          reset + 通用组件
  nav.css           顶栏 + 浮动灵动岛
  video.css         视频卡片 / 列表 / 播放器
  config.js         导航与页脚配置
  i18n.js           双语（data-lang + .zh-inline/.en-inline）
  topbar.js         顶栏渲染
  nav.js            灵动岛出现 / 收起 / morph
  footer.js         页脚注入
  data.js           数据层（瘦列表 + 按需详情 + 24h 缓存）
  feed.js           列表渲染
  player.js         播放页逻辑
  shorts.js         移动端四向手势
  theme-init.js     首屏语言防闪
  sw.js             离线壳（可选注册）

themes/
  paper.css         米黄纸感（列表 / 播放 / 关于）
  sky.css           星空深色（仅首页）

data/
  main_video_data.json          瘦索引：列表页与首页只读这个
  videos/data/<id>.json         详情：hook、完整描述、sources
img/                            封面与主视觉
```

## 加一条视频

1. 在 `data/main_video_data.json` 里加一条（字段：`id / type / title_zh / title_en / cover / date / duration / featured`）。
2. 在 `data/videos/data/<id>.json` 里写详情（`hook / full_description / sources[]`）。
3. 封面图丢进 `img/`，`cover` 写相对路径。

`type` 是 `long` 或 `short`，同一条视频只属于一种。

## sources 怎么写

```json
"sources": [
  { "platform": "youtube",  "embed": "dQw4w9WgXcQ", "url": "https://youtu.be/..." },
  { "platform": "bilibili", "embed": "BV1xx411c7mD", "url": "https://www.bilibili.com/video/..." },
  { "platform": "douyin",   "embed": "", "url": "https://www.douyin.com/video/..." }
]
```

- `embed` 填 **video id / BV 号**，或直接给完整 URL，`player.js` 会归一化。
- `embed` 为空时，播放区显示封面 + 「在原平台打开」按钮，不会裂。
- 抖音不支持 iframe，只能跳转。
- 数组顺序 = 默认优先级；用户在播放页切换过的平台记在 `localStorage.lg_player_platform`。

## 本地预览

```bash
python3 -m http.server 8080
# → http://localhost:8080
```

## 约定（别破）

1. 只改 `tokens.css` / `config.js` / `themes/*.css`，不往 `base.css` 里塞产品样式。
2. 主表永远是瘦索引，正文只在详情 JSON。
3. 双语靠双 span，跨页链接带 `?lang=`，不引 i18n 框架。
4. 全局不开 `scroll-behavior: smooth`；弹窗遮罩统一 6px 弱模糊（`.modal-mask`）。
