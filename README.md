<div align="center">

# 🌐 HTML Read and Edit

**Open `.html` files right inside your vault. Read the rendered page, edit the code, embed it in your notes.**

[![Release](https://img.shields.io/github/v/release/ShreyasDamase/obsidian-html-viewer?style=flat-square&color=7a5af8)](https://github.com/ShreyasDamase/obsidian-html-viewer/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-2b59c3?style=flat-square)](LICENSE)

</div>

![A technical drawing made in HTML, open in an Obsidian vault](docs/drawing.png)

<p align="center"><i>A full engineering drawing (front, side, top and isometric views, all SVG + JS) living in the vault next to the notes that explain it.</i></p>

---

## ✨ Why

Obsidian hides `.html` files. But HTML is where a lot of rich content lives: drawings, dashboards, charts, reports, interactive calculators, exported pages. **HTML Read and Edit** makes them first-class files in your vault:

| | |
| --- | --- |
| 📂 **See them** | `.html` and `.htm` files appear in the file explorer next to your notes. |
| 📖 **Read them** | One click shows the real rendered page: styles, SVG, charts, scripts. |
| ✏️ **Edit them** | The pencil button flips to the code. Flip back to see your change. |
| 🧩 **Embed them** | `![[page.html]]` in any note shows the page inline. |
| 🔒 **Stay safe** | Every page runs in a sandbox and cannot touch your vault. |

## 📸 Read and edit, side by side

![Reading view shows the rendered page, Editing view shows the HTML code](docs/preview.png)

## 🎮 Interactive pages just work

![An interactive differential-drive robot simulator running inside an Obsidian note](docs/interactive.png)

<p align="center"><i>A differential-drive robot simulator (canvas + JavaScript) running live in the vault. Drag the sliders and the robot drives. No browser, no server.</i></p>

Sliders, buttons, canvas animations, charts: if it runs in a browser, it runs in your note.

## ⚙️ How it works

![How HTML Read and Edit works](docs/how-it-works.png)

1. The plugin registers `.html` and `.htm`, so Obsidian lists and opens them.
2. Opening one draws the page inside a **sandboxed iframe**. Scripts can run (if you allow it), but the page can't reach your vault or Obsidian.
3. Relative links (images, CSS, JS) point at the HTML file's own folder, so files saved next to it just work.
4. The pencil button switches between the page and the code. Pick where the code opens in the settings:
   - **Note editor** *(default)*: Obsidian's own editor, with search, undo and your shortcuts.
   - **HTML view**: a separate tab with a plain code box that saves as you type, plus a *Toggle preview / source* command.
5. `![[page.html]]` in a note shows the page inline.

## 🛠️ Settings

| Setting | What it does |
| --- | --- |
| **Open HTML files with** | *Note editor* or *HTML view* (see above). Reload Obsidian after changing it. |
| **Open files in** | Show the rendered page or the code first. |
| **Run scripts in pages** | Let JavaScript in HTML files run. On by default. |
| **Embed height** | Height in pixels of `![[page.html]]` embeds. Default 600. |

## 📦 Install

**From Community plugins:** Settings → Community plugins → Browse → search **"HTML Read and Edit"** → Install → Enable.

**By hand:** download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/ShreyasDamase/obsidian-html-viewer/releases/latest) into `<vault>/.obsidian/plugins/html-read-edit/`, then enable it under Settings → Community plugins.

> [!NOTE]
> Only one plugin can handle `.html` files at a time. If another HTML plugin is on, turn it off and reload.

## 💡 Ideas for what to put in your vault

- Engineering drawings and diagrams made with SVG
- Charts and dashboards (Chart.js, D3, Plotly) next to the notes that explain them
- Saved web pages and exported reports
- Small interactive tools: calculators, converters, checklists, simulators

## 🔒 Security, network use and privacy

- HTML pages are shown in a sandboxed iframe. They cannot read your vault or call Obsidian. Turn off **Run scripts in pages** for files you don't trust.
- The plugin itself makes **no network requests** and collects **no data**. No ads, no telemetry.
- A page you open may load images, fonts or scripts from the internet if its own code links to them, the same as opening it in a browser.

## 📄 License

[MIT](LICENSE) © Shreyas Damase
