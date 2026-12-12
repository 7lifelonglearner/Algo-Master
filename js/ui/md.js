// Mini rendu Markdown pour les leçons et énoncés.
// Blocs : titres, paragraphes, listes, citations, tableaux, ``` code (algo = exécutable), :::encadrés.
import { esc } from './dom.js';
import { highlight } from './highlight.js';

function inline(s) {
  let out = '';
  const parts = s.split(/(`[^`]+`)/g);
  for (const p of parts) {
    if (p.startsWith('`') && p.endsWith('`') && p.length > 1) { out += `<code>${esc(p.slice(1, -1))}</code>`; continue; }
    let t = esc(p);
    t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/(^|[^*\w])\*(?!\s)(.+?)\*(?!\w)/g, '$1<em>$2</em>');
    t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, url) => {
      const ext = /^https?:/.test(url);
      return `<a href="${url}"${ext ? ' target="_blank" rel="noopener"' : ''}>${txt}</a>`;
    });
    t = t.replace(/ ([?!;:»])/g, '&nbsp;$1').replace(/« /g, '«&nbsp;');
    out += t;
  }
  return out;
}

const CALLOUT_TITLES = { astuce: 'Astuce', attention: 'Attention', retenir: 'À retenir', histoire: 'Le saviez-vous ?', info: 'Info' };

export function codeBlock(code, { lang = 'algo', input = null, run = true } = {}) {
  const body = lang === 'algo' ? highlight(code) : esc(code);
  if (lang !== 'algo' || !run) return `<div class="code-block"><pre><code>${body}</code></pre></div>`;
  return `<div class="code-block" data-runnable>
    <pre><code>${body}</code></pre>
    <textarea hidden class="cb-src">${esc(code)}</textarea>${input !== null ? `<textarea hidden class="cb-in">${esc(input)}</textarea>` : ''}
    <div class="cb-bar no-print">
      <button class="btn sm" data-cb="run" type="button">Exécuter</button>
      <button class="btn sm ghost" data-cb="open" type="button">Ouvrir dans l’atelier</button>
    </div>
    <div class="cb-out" aria-live="polite"></div>
  </div>`;
}

export function md(src) {
  if (!src) return '';
  const lines = String(src).replace(/\r/g, '').split('\n');
  let out = '';
  let i = 0;
  const para = [];
  const flush = () => {
    if (para.length) { out += `<p>${inline(para.join(' '))}</p>`; para.length = 0; }
  };
  while (i < lines.length) {
    const l = lines[i];
    const t = l.trim();
    if (t.startsWith('```')) {
      flush();
      const info = t.slice(3).trim();
      const lang = (info.split(/\s+/)[0] || 'algo').toLowerCase();
      const im = /input=(.*)$/.exec(info);
      const body = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) body.push(lines[i++]);
      i++;
      out += codeBlock(body.join('\n'), { lang, input: im ? im[1].split(';').join('\n') : null, run: !/norun/.test(info) });
      continue;
    }
    if (t.startsWith(':::')) {
      flush();
      const m = /^:::\s*(\w+)\s*(.*)$/.exec(t);
      const kind = m ? m[1] : 'info';
      const title = (m && m[2]) || CALLOUT_TITLES[kind] || '';
      const body = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') body.push(lines[i++]);
      i++;
      out += `<div class="callout ${kind}">${title ? `<span class="ct">${inline(title)}</span>` : ''}${md(body.join('\n'))}</div>`;
      continue;
    }
    if (/^#{2,4}\s/.test(t)) {
      flush();
      const n = t.match(/^#+/)[0].length;
      out += `<h${n}>${inline(t.slice(n).trim())}</h${n}>`;
      i++;
      continue;
    }
    if (t === '---') { flush(); out += '<hr class="rule">'; i++; continue; }
    if (/^[-*]\s/.test(t) || /^\d+[.)]\s/.test(t)) {
      flush();
      const ordered = /^\d/.test(t);
      const items = [];
      while (i < lines.length && (/^\s*[-*]\s/.test(lines[i]) || /^\s*\d+[.)]\s/.test(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
        const li = lines[i].trim();
        if (/^[-*]\s/.test(li) || /^\d+[.)]\s/.test(li)) items.push(li.replace(/^([-*]|\d+[.)])\s+/, ''));
        else items[items.length - 1] += ' ' + li;
        i++;
      }
      out += `<${ordered ? 'ol' : 'ul'}>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`;
      continue;
    }
    if (t.startsWith('>')) {
      flush();
      const body = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) body.push(lines[i++].trim().replace(/^>\s?/, ''));
      out += `<blockquote>${md(body.join('\n'))}</blockquote>`;
      continue;
    }
    if (t.startsWith('|')) {
      flush();
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(lines[i++].trim());
      const cells = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const hasHead = rows.length > 1 && /^\|?\s*:?-{2,}/.test(rows[1]);
      let tbl = '<table>';
      if (hasHead) tbl += `<thead><tr>${cells(rows[0]).map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead>`;
      tbl += '<tbody>' + rows.slice(hasHead ? 2 : 0).map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('') + '</tbody></table>';
      out += `<div style="overflow-x:auto">${tbl}</div>`;
      continue;
    }
    if (t === '') { flush(); i++; continue; }
    para.push(t);
    i++;
  }
  flush();
  return out;
}

export { inline as mdInline };
