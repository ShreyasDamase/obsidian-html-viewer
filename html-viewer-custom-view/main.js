/* HTML Viewer
 * - .html / .htm files open as a rendered preview (like Reading view for notes).
 * - The pencil button in the tab header flips to the source (like Editing view); edits save to the file.
 * - ![[file.html]] inside a note shows the page inline.
 */
const { Plugin, FileView, setIcon, Notice } = require('obsidian');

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


const VIEW_TYPE = 'html-viewer';
const SANDBOX = 'allow-scripts allow-popups allow-popups-to-escape-sandbox';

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


class HtmlFileView extends FileView {
  constructor(leaf) {
    super(leaf);
    this.navigation = true;
    this.mode = 'preview';
    this.saveTimer = null;
  }
  getViewType() { return VIEW_TYPE; }
  getDisplayText() { return this.file ? this.file.name : 'HTML'; }
  getIcon() { return 'globe'; }

  async onOpen() {
    this.contentEl.addClass('html-viewer-view');
    this.frame = this.contentEl.createEl('iframe', { cls: 'html-viewer-frame' });
    this.frame.setAttribute('sandbox', SANDBOX);

    this.editor = this.contentEl.createEl('textarea', { cls: 'html-viewer-source' });
    this.editor.spellcheck = false;
    this.editor.addEventListener('input', () => this.queueSave());
    this.editor.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {            // keep Tab inside the editor, two spaces
        e.preventDefault();
        const t = this.editor, s = t.selectionStart;
        t.value = t.value.slice(0, s) + '  ' + t.value.slice(t.selectionEnd);
        t.selectionStart = t.selectionEnd = s + 2;
        this.queueSave();
      }
    });

    this.toggleBtn = this.addAction('pencil', 'Current view: preview\nClick to edit source', () => this.toggleMode());
    this.setMode('preview');
  }

  async onLoadFile(file) { await this.render(file); }
  async onUnloadFile() { await this.flushSave(); this.frame.srcdoc = ''; }
  async onClose() { await this.flushSave(); }

  toggleMode() { this.setMode(this.mode === 'preview' ? 'source' : 'preview'); }

  async setMode(mode) {
    if (mode === 'preview') {
      await this.flushSave();
      this.frame.srcdoc = withBase(this.editor.value, this.file ? baseFor(this.app, this.file.path) : '');       // show what is in the editor right now
    }
    this.mode = mode;
    this.frame.style.display = mode === 'preview' ? '' : 'none';
    this.editor.style.display = mode === 'source' ? '' : 'none';
    setIcon(this.toggleBtn, mode === 'preview' ? 'pencil' : 'book-open');
    const label = mode === 'preview' ? 'Current view: preview\nClick to edit source' : 'Current view: source\nClick for preview';
    this.toggleBtn.setAttribute('aria-label', label);
    if (mode === 'source') this.editor.focus();
  }

  async render(file) {
    if (!this.frame || !file) return;
    const text = await this.app.vault.read(file);
    this.frame.srcdoc = withBase(text, baseFor(this.app, file.path));
    if (this.editor.value !== text && document.activeElement !== this.editor) this.editor.value = text;
  }

  queueSave() {
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.flushSave(), 600);
  }
  async flushSave() {
    clearTimeout(this.saveTimer);
    this.saveTimer = null;
    if (this.file && this.editor && this.editor.value !== this.lastSaved) {
      this.lastSaved = this.editor.value;
      await this.app.vault.modify(this.file, this.editor.value);
    }
  }
}

module.exports = class HtmlViewerPlugin extends Plugin {
  async onload() {
    this.registerView(VIEW_TYPE, (leaf) => new HtmlFileView(leaf));
    registerHtmlExtensions(this, VIEW_TYPE);

    this.addCommand({
      id: 'toggle-preview-source',
      name: 'Toggle HTML preview / source',
      checkCallback: (checking) => {
        const view = this.app.workspace.getActiveViewOfType(HtmlFileView);
        if (!view) return false;
        if (!checking) view.toggleMode();
        return true;
      },
    });

    // Reload the preview when the file changes on disk or in the vault.
    this.registerEvent(this.app.vault.on('modify', (file) => {
      this.app.workspace.getLeavesOfType(VIEW_TYPE).forEach((leaf) => {
        const view = leaf.view;
        if (view && view.file && view.file.path === file.path) view.render(file);
      });
    }));

    // ![[file.html]] inside a note shows the page inline.
    this.registerMarkdownPostProcessor((el, ctx) => {
      el.querySelectorAll('.internal-embed').forEach(async (embed) => {
        const src = embed.getAttribute('src');
        if (!src) return;
        const path = src.split('#')[0];
        if (!/\.html?$/i.test(path)) return;
        const file = this.app.metadataCache.getFirstLinkpathDest(path, ctx.sourcePath);
        if (!file) return;
        const html = await this.app.vault.read(file);
        embed.empty();
        embed.removeClass('is-unresolved');
        const frame = embed.createEl('iframe', { cls: 'html-viewer-embed' });
        frame.setAttribute('sandbox', SANDBOX);
        frame.srcdoc = withBase(html, baseFor(this.app, file.path));
      });
    });
  }
};
