<div align="center">

<img src="docs/icons/file-code.svg" width="56" height="56" alt="">

# HTML Read and Edit

**Read, edit and embed `.html` files inside your Obsidian vault.**

[![Release](https://img.shields.io/github/v/release/ShreyasDamase/obsidian-html-viewer?style=flat-square&color=7a5af8)](https://github.com/ShreyasDamase/obsidian-html-viewer/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-2b59c3?style=flat-square)](LICENSE)

</div>

![A technical drawing made in HTML, open in an Obsidian vault](docs/drawing.png)

<p align="center"><i>An engineering drawing (front, side, top and isometric views, built with SVG and JavaScript) kept in the vault next to the notes that explain it.</i></p>

---

## Overview

Obsidian hides `.html` files, yet a lot of rich content lives in HTML: drawings, dashboards, charts, reports, interactive calculators and saved web pages. HTML Read and Edit makes these first-class files in your vault.

## Features

| | Feature | Description |
| :---: | --- | --- |
| <img src="docs/icons/folder-open.svg" width="20" height="20" alt=""> | **Browse** | `.html` and `.htm` files appear in the file explorer next to your notes. |
| <img src="docs/icons/book-open.svg" width="20" height="20" alt=""> | **Read** | Open a file to see the rendered page, with its styles, SVG, charts and scripts. |
| <img src="docs/icons/pencil.svg" width="20" height="20" alt=""> | **Edit** | The pencil button switches to the code; switch back to see your change. |
| <img src="docs/icons/app-window.svg" width="20" height="20" alt=""> | **Embed** | `![[page.html]]` in any note shows the page inline. |
| <img src="docs/icons/square-code.svg" width="20" height="20" alt=""> | **Code blocks** | A code block tagged `html-preview` shows its code as a page, right in the note. |
| <img src="docs/icons/shield-check.svg" width="20" height="20" alt=""> | **Sandboxed** | Every page runs in a sandbox and cannot access your vault or Obsidian. |

## Screenshots

### Reading and Editing views

![Reading view shows the rendered page, Editing view shows the HTML code](docs/preview.png)

### Interactive pages

![An interactive differential-drive robot simulator running inside an Obsidian note](docs/interactive.png)

<p align="center"><i>A differential-drive robot simulator (canvas and JavaScript) running in the vault. The sliders drive the robot live, with no browser or server.</i></p>

Sliders, buttons, canvas animations and charts all work: if a page runs in a browser, it runs in your vault.

## How it works

![How HTML Read and Edit works](docs/how-it-works.png)

1. The plugin registers the `.html` and `.htm` extensions, so Obsidian lists and opens these files.
2. An opened file is drawn in a **sandboxed iframe**. Scripts can run if you allow them, but the page cannot reach your vault or Obsidian.
3. Relative links (images, CSS, JavaScript) resolve against the HTML file's own folder, so files saved next to it load as expected.
4. The pencil button switches between the page and its code. The settings choose where the code opens:
   - **Note editor** (default): Obsidian's own editor, with search, undo and your shortcuts.
   - **HTML view**: a separate tab with a plain code editor that saves as you type, plus a *Toggle preview / source* command.
5. `![[page.html]]` in a note shows the page inline.

## HTML code blocks

Tag a code block `html-preview` and the note shows the page instead of the code. Plain `html` code blocks are unchanged and stay highlighted code.

````markdown
```html-preview
<h1>Hello</h1>
<p>This block is shown as a page, not as code.</p>
```
````

- Works in Reading view and Live Preview. In Live Preview, click the block's edit button to change the code.
- Relative links in the block resolve against the note's folder.
- The page height follows the **Embed height** setting; longer pages scroll inside the frame.

## Settings

| Setting | Description |
| --- | --- |
| **Open HTML files with** | *Note editor* or *HTML view* (see [How it works](#how-it-works)). Reload Obsidian after changing it. |
| **Open files in** | Show the rendered page or the code first. |
| **Run scripts in pages** | Allow JavaScript in pages to run. On by default. |
| **Embed height** | Height in pixels of `![[page.html]]` embeds and `html-preview` code blocks. Default 600. |

## Installation

**Community plugins:** Settings → Community plugins → Browse → search for **HTML Read and Edit** → Install → Enable.

**Manual:** download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/ShreyasDamase/obsidian-html-viewer/releases/latest) into `<vault>/.obsidian/plugins/html-read-edit/`, then enable the plugin under Settings → Community plugins.

> [!NOTE]
> Only one plugin can handle `.html` files at a time. If another HTML plugin is enabled, disable it and reload Obsidian.

## Use cases

- Engineering drawings and diagrams built with SVG
- Charts and dashboards (Chart.js, D3, Plotly) next to the notes that explain them
- Saved web pages and exported reports
- Small interactive tools: calculators, converters, checklists and simulators

## Security and privacy

- Pages are shown in a sandboxed iframe and cannot read your vault or call Obsidian. Turn off **Run scripts in pages** for files you don't trust.
- The plugin makes **no network requests** and collects **no data**: no ads, no telemetry.
- A page you open may load images, fonts or scripts from the internet if its own code links to them, just as it would in a browser.

## License

[MIT](LICENSE) © Shreyas Damase. Icons from [Lucide](https://lucide.dev) ([ISC](docs/icons/LICENSE)).
