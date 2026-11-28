/* HTML Viewer (reuses Obsidian's own note editor)
 * - .html / .htm files open like notes: the pencil button toggles Reading <-> Editing.
 * - Editing shows the HTML code in Obsidian's editor (Source mode).
 * - Reading replaces the markdown rendering with the page itself, shown in a sandboxed iframe.
 * - ![[file.html]] inside a note shows the page inline.
 */
const { Plugin, MarkdownView, Notice } = require('obsidian');

// Register each extension on its own, so one that is already taken (for example by the
// other HTML Viewer variant) does not stop the plugin from loading.
function registerHtmlExtensions(plugin, viewType) {
  const failed = [];
  for (const ext of ['html', 'htm']) {
    try { plugin.registerExtensions([ext], viewType); } catch (e) { failed.push('.' + ext); }
  }
  if (failed.length) {
    new Notice('HTML Viewer: ' + failed.join(', ') + ' is already handled by another plugin. Turn off the other HTML viewer plugin and reload.');
  }
}


const SANDBOX = 'allow-scripts allow-popups allow-popups-to-escape-sandbox';
const isHtml = (p) => /\.html?$/i.test(p || '');

// Relative links (images, .css, .js next to the file) resolve against the file's own folder.
function baseFor(app, path) {
  const f = app.vault.getAbstractFileByPath(path);
  if (!f) return '';
  const url = app.vault.getResourcePath(f).split('?')[0];
  return url.slice(0, url.lastIndexOf('/') + 1);
}
function withBase(html, base) {
  if (!base || /<base\s/i.test(html)) return html;
  const tag = '<base href="' + base + '">';
  return /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (m) => m + tag) : tag + html;
}


module.exports = class HtmlViewerPlugin extends Plugin {
  async onload() {
    // 1. Open .html / .htm with Obsidian's normal note view (gives the editor and the pencil toggle).
    registerHtmlExtensions(this, 'markdown');

    // 2. Reading mode: replace the markdown rendering with the real page.
    this.registerMarkdownPostProcessor((el, ctx) => {
      if (!isHtml(ctx.sourcePath)) return;
      const info = ctx.getSectionInfo(el);
      if (!info) return;
      const embedded = !!el.closest('.markdown-embed');
      if (info.lineStart !== 0) {          // every section except the first is hidden
        el.empty();
        return;
      }
      el.empty();
      const frame = el.createEl('iframe', { cls: embedded ? 'html-viewer-embed' : 'html-viewer-page-frame' });
      frame.setAttribute('sandbox', SANDBOX);
      frame.srcdoc = withBase(info.text, baseFor(this.app, ctx.sourcePath));              // info.text is the whole file
      if (!embedded) {
        setTimeout(() => {
          const view = el.closest('.markdown-preview-view');
          if (view) view.addClass('html-viewer-page');
        }, 0);
      }
    });

    // 3. Open .html files in Reading mode, and make Editing mode use Source mode (raw code).
    this.registerEvent(this.app.workspace.on('file-open', (file) => {
      if (!file || !isHtml(file.path)) return;
      const view = this.app.workspace.getActiveViewOfType(MarkdownView);
      if (!view || !view.file || view.file.path !== file.path) return;
      try { view.setState({ ...view.getState(), mode: 'preview' }, { history: false }); } catch (e) { /* ignore */ }
    }));
    const forceSource = () => {
      const view = this.app.workspace.getActiveViewOfType(MarkdownView);
      if (!view || !view.file || !isHtml(view.file.path)) return;
      const st = view.getState();
      if (st.mode === 'source' && !st.source) {
        try { view.setState({ ...st, source: true }, { history: false }); } catch (e) { /* ignore */ }
      }
    };
    this.registerEvent(this.app.workspace.on('layout-change', forceSource));
    this.registerEvent(this.app.workspace.on('active-leaf-change', forceSource));
  }
};
