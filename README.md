# 宋彪 · 个人作品集

用 React 19 和 Vite 7 构建的个人网站，展示视觉设计、AI 设计、品牌设计与三维动画作品。

## 本地运行

使用 Node.js 22.12 或更高版本和 pnpm 11.25.0。在仓库根目录运行以下命令。

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
```

在浏览器中打开终端显示的本地地址。开发模式支持修改后自动刷新。

## 构建与预览

```sh
pnpm run build
pnpm preview
```

构建结果在 `dist/` 中。可双击 `dist/index.html` 离线查看，或将 `dist/` 里的文件发布到静态站点。部署时请保留 `assets/`、`media/` 和 `licenses/` 的目录结构。

Windows 上也可以双击 `预览作品集.cmd` 打开已构建的版本。修改源文件后请重新构建，或运行 `pnpm dev` 查看最新改动。

## 编辑内容

| 文件或目录 | 用途 |
| --- | --- |
| `src/content.js` | 个人介绍、联系邮箱、项目文案与图片顺序 |
| `src/App.jsx` | 导航、首页、项目展示和联系区 |
| `src/Showcase.jsx` | 首页下方的横向作品轮播 |
| `src/PrismCarousel.jsx` | 品牌设计轮播 |
| `src/backgrounds/` | 首屏动态背景和各模块的渐变背景 |
| `src/usePortfolioMotion.js` | 开场与滚动动效 |
| `public/media/` | 网页使用的图片、视频和缩略图 |
| `vite.config.js` | 发布资源清单和离线预览脚本的构建设置 |

素材按 `vite.config.js` 里的 `published` 清单复制到构建目录。新增素材目录时，请同步更新这份清单。
