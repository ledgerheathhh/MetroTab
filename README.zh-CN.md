# MetroTab

[English](README.md) · **简体中文**

MetroTab 是一款以 Windows 8.1 开始屏幕为灵感的浏览器主页。你可以把常用网站和日历、天气、便笺、番茄钟放在一起，按用途分组，也可以直接用键盘搜索。

![深色主题下的中文开始屏幕，包含常用应用、工作效率和生活娱乐三组磁贴](docs/screenshots/zh-start.png)

## 本地运行

准备好 Node.js 和 npm。项目已在 Node.js 22 下验证。

```sh
git clone https://github.com/ledgerheathhh/MetroTab.git
cd MetroTab
npm ci
npm run dev
```

打开 Vite 在终端中显示的本地地址。MetroTab 以网页形式运行。如果想把它设为浏览器主页，请使用持续可访问的页面地址。

## 设置自己的开始屏幕

**切换语言**。点击右上角的齿轮，选择 **Settings → Language → 简体中文** 或 **设置 → 语言 → English**。首次打开时，中文浏览器默认显示简体中文，其他语言默认显示英文。手动选择后，当前站点会记住你的偏好。自定义的磁贴名称、分组和便笺正文会保留原文。

**固定网站**。点击右上角的 **＋**，选择「网站」。以下图为例，名称填 `MDN Web Docs`，网址填 `https://developer.mozilla.org`，在「分组」中输入「开发工具」，点击「保存」即可创建分组并固定磁贴。示例使用的图标是 `lucide:code-xml`。

| 窄屏布局 | 添加网站 | 语言和外观 |
| :---: | :---: | :---: |
| ![窄屏下的开始屏幕](docs/screenshots/zh-mobile.png) | ![将 MDN Web Docs 添加到开发工具分组](docs/screenshots/zh-add.png) | ![设置面板中已选简体中文和深色主题](docs/screenshots/zh-settings.png) |

### 调整布局

右键点击磁贴，或点击右上角的铅笔进入编辑模式。拖动磁贴可以调整顺序，拖到另一组的磁贴上即可跨组移动。底部操作栏支持前移、后移、切换大小、编辑和取消固定。点击「完成」或按 **Esc** 退出编辑。

![浅色主题下选中照片磁贴，底部显示编辑操作栏](docs/screenshots/zh-edit.png)

磁贴有小、中、宽、大四种尺寸，分别占用 1×1、2×2、4×2、4×4 个网格。桌面端横向浏览各组，窄屏端上下滚动。点击磁贴下方的向下箭头，可以按名称查看所有应用。

## 常用操作

| 想做什么 | 如何操作 |
| --- | --- |
| 查找磁贴 | 按 `/` 或直接输入英文字母、数字，点击匹配的磁贴即可打开。 |
| 搜索网页 | 输入关键词后按回车，也可以直接输入网址。搜索面板支持 Bing、Google、Baidu、DuckDuckGo 和 GitHub。 |
| 查看时间 | 点击时钟切换秒数显示。时钟和日历使用设备本地时间。 |
| 记录想法 | 点击「便笺」，输入正文后保存。调大磁贴可以显示更多内容。 |
| 开始专注 | 点击「番茄钟」开始 25 分钟专注，之后休息 5 分钟，每四轮休息 15 分钟。再次点击可暂停或继续。首次启动时，浏览器可能会询问通知权限。 |
| 更改天气城市 | 编辑「天气」磁贴并修改城市。默认显示上海天气，每 30 分钟刷新，以摄氏度显示。 |

## 备份与恢复

磁贴、偏好设置和计时进度保存在浏览器的本地存储中。不同站点的存储相互独立，即使只换了端口，也可能看不到原来的布局。

1. 换站点或重置前，在 **设置 → 数据 → 导出** 中保存 JSON 备份。备份包含磁贴、便笺和语言等设置，番茄钟计时进度仅保留在本机。
2. 在目标站点点击「导入」，选择备份文件。导入布局会替换当前磁贴，如需保留请先导出。

未改动的旧版七磁贴布局会自动升级，已自定义的布局会保留。导入支持包含 `kind` 字段的扁平磁贴格式。更早的 GridStack 备份使用 `type` 和嵌套的 `content`，暂不支持直接导入。

## 构建与预览

```sh
npm run build
npm run preview
```

Vite 将静态站点输出到 `dist/`，部署时请将其内容放在网站根目录。项目使用 Vue 3、TypeScript、Pinia、VueUse、Tailwind CSS 和 CSS Grid。中英文文案集中在 [src/i18n.ts](src/i18n.ts)。

## 服务与素材

- 天气由 [Open-Meteo](https://open-meteo.com/) 提供。自定义城市名会发送给其地理编码服务，无需设备定位。
- 默认图标来自 [Material Design Icons](https://github.com/Templarian/MaterialDesign-JS)，已随项目打包。自定义 [Iconify](https://iconify.design/) 图标和远程壁纸需要联网加载。
- 随项目打包的照片来自 Unsplash，包括[山间湖泊](https://images.unsplash.com/photo-1470770841072-f978cf4d019e)、[云层](https://images.unsplash.com/photo-1533983272060-edb6f56af634)和[热气球](https://images.unsplash.com/photo-1507608616759-54f48f0af0ee)。

MetroTab 采用 [MIT 许可证](LICENSE)。
