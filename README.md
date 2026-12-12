# MetroTab

**English** · [简体中文](README.zh-CN.md)

A browser start page inspired by the Windows 8.1 Start screen. Pin sites next to your calendar, weather, notes and Pomodoro timer. Organize them into groups and search from the keyboard.

![MetroTab in English with three groups of live tiles in the dark theme](docs/screenshots/en-start.png)

## Run locally

Use Node.js and npm. This project has been tested with Node.js 22.

```sh
git clone https://github.com/ledgerheathhh/MetroTab.git
cd MetroTab
npm ci
npm run dev
```

Open the local URL printed by Vite. MetroTab runs as a web page. To use it as your browser homepage, set the homepage URL to a running instance.

## Make it yours

**Switch languages** with the gear in the top right. Choose **Settings → Language → English** or **设置 → 语言 → 简体中文**. MetroTab starts in Simplified Chinese for Chinese browser locales and English otherwise. It remembers your choice on this site. Your own tile names, groups and notes stay as entered.

**Pin a site** with the **+** button. To recreate the example below, choose **Website**, enter `MDN Web Docs` and `https://developer.mozilla.org`, then type `Developer tools` in **Group**. Choose **Save** to create the group and pin the tile. The example uses `lucide:code-xml` as its icon.

| Narrow screen | Add a website | Language and appearance |
| :---: | :---: | :---: |
| ![Start screen on a narrow viewport](docs/screenshots/en-mobile.png) | ![Adding MDN Web Docs to Developer tools](docs/screenshots/en-add.png) | ![Settings with English and dark mode selected](docs/screenshots/en-settings.png) |

### Arrange tiles

Right-click a tile or select the pencil to enter edit mode. Drag a tile within a group or drop it on a tile in another group. The bottom bar lets you move, resize, edit or unpin the selection. Choose **Done** or press **Esc** to finish.

![Photos selected in the light theme with the editing toolbar along the bottom](docs/screenshots/en-edit.png)

Tiles come in four sizes, from a small 1×1 shortcut to a large 4×4 tile. Desktop groups extend horizontally. On narrow screens they stack vertically. Select the down arrow below the tiles to browse all apps by name.

## Everyday shortcuts

| Action | How it works |
| --- | --- |
| Find a tile | Press `/` or start typing a letter or digit. Select a match to open it. |
| Search the web | Enter a query and press **Enter**. Choose Bing, Google, Baidu, DuckDuckGo or GitHub in the search panel. You can also enter a web address. |
| Check the time | Select the clock to toggle seconds. The clock and calendar use the device's local time. |
| Write a note | Select **Notes**, enter your text and save. Resize the tile to show more of the note. |
| Start a focus session | Select **Pomodoro** for 25 minutes of focus, then a 5-minute break. Every fourth break lasts 15 minutes. Select the timer again to pause or resume. The browser may ask for notification permission on the first start. |
| Change the weather city | Edit **Weather** and set **City**. The default is Shanghai. Forecasts refresh every 30 minutes and use Celsius. |

## Back up your layout

MetroTab keeps tiles, preferences and timer progress in the browser's local storage. Each origin has its own data, so switching hosts or ports can make a layout appear to be missing.

1. Before changing sites or resetting, choose **Settings → Data → Export**. The JSON file includes tiles, notes and settings, including your language. Timer progress stays on the device.
2. On the destination site, choose **Import** and select the JSON file. Importing a board replaces the current tiles. Back them up first if you want to keep them.

The untouched seven-tile layout upgrades automatically. Customized layouts stay in place. The importer accepts flat tile records with a `kind` field. Older GridStack backups with nested `type` and `content` fields are unsupported.

## Build and preview

```sh
npm run build
npm run preview
```

Vite writes the static site to `dist/`. Serve it from the root of a web origin. The UI uses Vue 3, TypeScript, Pinia, VueUse, Tailwind CSS and CSS Grid. Both language dictionaries are in [src/i18n.ts](src/i18n.ts).

## Services and credits

- [Open-Meteo](https://open-meteo.com/) supplies weather data. Custom city names go to its geocoding service. MetroTab does not request device location.
- Default icons from [Material Design Icons](https://github.com/Templarian/MaterialDesign-JS) are bundled locally. Custom [Iconify](https://iconify.design/) icons and remote wallpapers load over the network.
- The bundled photographs come from Unsplash, featuring a [mountain lake](https://images.unsplash.com/photo-1470770841072-f978cf4d019e), [clouds](https://images.unsplash.com/photo-1533983272060-edb6f56af634) and [hot air balloons](https://images.unsplash.com/photo-1507608616759-54f48f0af0ee).

MetroTab is released under the [MIT License](LICENSE).
