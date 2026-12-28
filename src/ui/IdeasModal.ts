import { GameIdeaEntry } from '../types/models';
import { getPlayerSkin } from '../data/cosmeticsCatalog';
import { censorProfanity, censorProfanityHtml } from '../systems/ProfanityFilter';
import { LIGHTBULB_SVG, renderSkinHeadAvatarHtml, renderSkinMiniPreviewHtml } from './AvatarPreview';

export type IdeasTab = 'SUBMIT' | 'FOUNDER_INBOX';

const ALLOWED_TAGS = new Set([
  'B',
  'STRONG',
  'I',
  'EM',
  'U',
  'UL',
  'OL',
  'LI',
  'BR',
  'P',
  'DIV',
  'CODE',
]);

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function sanitizeRichHtml(rawHtml: string): string {
  if (!rawHtml) return '';
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${rawHtml}</div>`, 'text/html');
  const root = doc.body.firstElementChild;
  if (!root) return '';

  const walk = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return escapeHtml(node.textContent ?? '');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const el = node as HTMLElement;
    const tag = el.tagName.toUpperCase();
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'IFRAME' || tag === 'OBJECT' || tag === 'EMBED') {
      return '';
    }
    const inner = Array.from(el.childNodes).map(walk).join('');
    if (!ALLOWED_TAGS.has(tag)) return inner;
    if (tag === 'BR') return '<br />';
    const lower = tag.toLowerCase();
    return `<${lower}>${inner}</${lower}>`;
  };

  return walk(root).trim();
}

function formatDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    return `${dd}.${mm} ${hh}:${mi}`;
  } catch {
    return '';
  }
}

function statusTag(status: GameIdeaEntry['status']): string {
  if (status === 'approved') return `<span class="tag ok">Bəyənildi</span>`;
  if (status === 'rejected') return `<span class="tag bad">Rədd</span>`;
  return `<span class="tag warn">Gözləyir</span>`;
}

export function renderIdeasModal(
  container: HTMLElement,
  opts: {
    activeTab: IdeasTab;
    isFounder: boolean;
    myIdeas: GameIdeaEntry[];
    founderIdeas: GameIdeaEntry[];
    loading: boolean;
    onTab: (tab: IdeasTab) => void;
    onRefresh: () => void;
    onSubmitIdea: (title: string, bodyHtml: string) => void;
    onReviewIdea: (ideaId: string, status: 'pending' | 'approved' | 'rejected') => void;
    onSetIdeaSkin: (username: string, grant: boolean) => void;
  }
): void {
  const safeTab: IdeasTab = !opts.isFounder ? 'SUBMIT' : opts.activeTab;
  const pendingCount = opts.founderIdeas.filter((i) => i.status === 'pending').length;

  const tabsHtml = opts.isFounder
    ? `
      <div class="tabs">
        <button class="tab-btn ${safeTab === 'FOUNDER_INBOX' ? 'active' : ''}" data-idea-tab="FOUNDER_INBOX" style="color:#fbbf24;">
          Gələn Fikirlər (${opts.founderIdeas.length})${pendingCount > 0 ? ` <span class="chat-badge visible">${pendingCount}</span>` : ''}
        </button>
        <button class="tab-btn ${safeTab === 'SUBMIT' ? 'active' : ''}" data-idea-tab="SUBMIT">Fikir Yaz</button>
      </div>
    `
    : '';

  let bodyHtml = '';

  if (safeTab === 'FOUNDER_INBOX' && opts.isFounder) {
    const cards = opts.founderIdeas
      .map((idea) => {
        const safeName = escapeHtml(idea.username);
        const safeDisplayName = escapeHtml(censorProfanity(idea.username));
        const safeTitle = escapeHtml(censorProfanity(idea.title));
        const safeBody = censorProfanityHtml(sanitizeRichHtml(idea.bodyHtml));
        return `
          <div class="box" style="display:flex;flex-direction:column;gap:8px;border-color:${idea.status === 'approved' ? 'var(--accent-green)' : idea.status === 'rejected' ? 'var(--accent-danger)' : '#fbbf24'};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:8px;">
                ${renderSkinHeadAvatarHtml(idea.skinId, 28)}
                <div>
                  <strong style="font-size:12.5px;">@${safeDisplayName}</strong>
                  <span class="mono" style="font-size:10.5px;color:var(--text-muted);margin-left:6px;">${formatDateTime(idea.createdAt)}</span>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:6px;">
                ${idea.hasIdeaSkin ? `<span class="tag ok" style="border-color:#fbbf24;color:#fef08a;">İşıq Skini var</span>` : ''}
                ${statusTag(idea.status)}
              </div>
            </div>
            <strong style="font-size:13.5px;color:#fef08a;">${safeTitle}</strong>
            <div class="idea-rich-body">${safeBody}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn-success" data-idea-status="${idea.id}:approved" style="padding:4px 10px;font-size:11px;">Bəyən</button>
              <button data-idea-status="${idea.id}:rejected" style="padding:4px 10px;font-size:11px;border-color:var(--accent-danger);color:#ff9b98;">Rədd Et</button>
              ${
                idea.hasIdeaSkin
                  ? `<button data-idea-skin-revoke="${safeName}" style="padding:4px 10px;font-size:11px;border-color:var(--accent-danger);color:#ff9b98;margin-left:auto;">İşıq Skinini Geri Al</button>`
                  : `<button class="btn-primary" data-idea-skin-grant="${safeName}" style="padding:4px 10px;font-size:11px;margin-left:auto;">İşıq Skini Ver</button>`
              }
            </div>
          </div>
        `;
      })
      .join('');

    bodyHtml = `
      <div class="box" style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;">
        <span style="font-size:12px;">Bəyənilən fikirlərin müəllifinə <strong>İdeya İşığı</strong> skini və filialı verə bilərsən.</span>
        <button id="btn-ideas-refresh" style="padding:4px 10px;font-size:11.5px;">${opts.loading ? '...' : 'Yenilə'}</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${cards || `<div class="box" style="text-align:center;color:var(--text-muted);font-size:12px;">${opts.loading ? 'Yüklənir...' : 'Hələ göndərilən fikir yoxdur.'}</div>`}
      </div>
    `;
  } else {
    const ideaSkin = getPlayerSkin('idea_innovator');
    const myRows = opts.myIdeas
      .map(
        (m) => `
        <div class="box" style="display:flex;flex-direction:column;gap:6px;padding:8px 10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <strong style="font-size:12.5px;">${escapeHtml(censorProfanity(m.title))}</strong>
            <div style="display:flex;align-items:center;gap:6px;">
              <span class="mono" style="font-size:10px;color:var(--text-muted);">${formatDateTime(m.createdAt)}</span>
              ${statusTag(m.status)}
            </div>
          </div>
          <div class="idea-rich-body">${censorProfanityHtml(sanitizeRichHtml(m.bodyHtml))}</div>
        </div>
      `
      )
      .join('');

    bodyHtml = `
      <div class="box" style="display:flex;align-items:center;gap:12px;background:linear-gradient(135deg, #161f2e, #242116);border-color:#fbbf24;">
        ${renderSkinMiniPreviewHtml(ideaSkin)}
        <div style="display:flex;flex-direction:column;gap:3px;flex:1;">
          <strong style="font-size:13px;color:#fef08a;display:flex;align-items:center;gap:5px;">${LIGHTBULB_SVG} İdeya İşığı Mükafatı</strong>
          <span style="font-size:11.5px;color:#cbd5e1;">Yeni xüsusiyyət və ya fikir yaz. Bəyənilib oyuna əlavə olunarsa, Fazil sənə özəl <strong>İdeya İşığı</strong> skini və <strong>İşıq Studiyası</strong> filialını verəcək.</span>
        </div>
      </div>

      <form id="ideas-submit-form" class="box" style="display:flex;flex-direction:column;gap:8px;">
        <input id="idea-title-input" type="text" maxlength="100" placeholder="Fikrin başlığı (məs. Yeni mini oyun, yeni detal...)" style="width:100%;padding:8px 10px;" />
        <div class="rt-toolbar" role="toolbar" aria-label="Mətn formatı">
          <button type="button" class="rt-btn" data-rt="bold" title="Qalın"><strong>B</strong></button>
          <button type="button" class="rt-btn" data-rt="italic" title="Maili"><em>I</em></button>
          <button type="button" class="rt-btn" data-rt="underline" title="Altı xətli"><u>U</u></button>
          <button type="button" class="rt-btn" data-rt="insertUnorderedList" title="Nöqtəli siyahı">• Siyahı</button>
          <button type="button" class="rt-btn" data-rt="insertOrderedList" title="Nömrəli siyahı">1. Siyahı</button>
          <button type="button" class="rt-btn" data-rt="code" title="Kod">Kod</button>
          <button type="button" class="rt-btn" data-rt="removeFormat" title="Formatı təmizlə" style="margin-left:auto;">Təmizlə</button>
        </div>
        <div id="ideas-editor" class="rt-editor" contenteditable="true" data-placeholder="Fikrini ətraflı yaz (nə əlavə edək, necə işləsin)..."></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="submit" class="btn-primary" style="padding:8px 16px;">Fikri Göndər</button>
        </div>
      </form>

      ${
        opts.myIdeas.length > 0
          ? `<div class="box-title" style="margin-top:8px;">Mənim Göndərdiyim Fikirlər (${opts.myIdeas.length})</div>
             <div style="display:flex;flex-direction:column;gap:6px;">${myRows}</div>`
          : ''
      }
    `;
  }

  container.innerHTML = tabsHtml + bodyHtml;

  container.querySelectorAll<HTMLButtonElement>('[data-idea-tab]').forEach((b) => {
    b.addEventListener('click', () => opts.onTab(b.dataset.ideaTab as IdeasTab));
  });
  container.querySelector('#btn-ideas-refresh')?.addEventListener('click', opts.onRefresh);

  if (safeTab === 'FOUNDER_INBOX' && opts.isFounder) {
    container.querySelectorAll<HTMLButtonElement>('[data-idea-status]').forEach((b) => {
      b.addEventListener('click', () => {
        const [id, st] = (b.dataset.ideaStatus ?? '').split(':');
        if (id && st) opts.onReviewIdea(id, st as 'pending' | 'approved' | 'rejected');
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-idea-skin-grant]').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.ideaSkinGrant) opts.onSetIdeaSkin(b.dataset.ideaSkinGrant, true);
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-idea-skin-revoke]').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.ideaSkinRevoke) opts.onSetIdeaSkin(b.dataset.ideaSkinRevoke, false);
      });
    });
    return;
  }

  const editor = container.querySelector<HTMLElement>('#ideas-editor');
  container.querySelectorAll<HTMLButtonElement>('[data-rt]').forEach((btn) => {
    btn.addEventListener('mousedown', (e) => {
      e.preventDefault();
      if (!editor) return;
      editor.focus();
      const cmd = btn.dataset.rt ?? '';
      if (cmd === 'code') {
        const sel = window.getSelection();
        const text = sel?.toString() ?? '';
        if (text) {
          document.execCommand('insertHTML', false, `<code>${escapeHtml(text)}</code>`);
        }
      } else {
        document.execCommand(cmd, false);
      }
    });
  });

  container.querySelector('#ideas-submit-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const titleEl = container.querySelector<HTMLInputElement>('#idea-title-input');
    const title = censorProfanity(titleEl?.value.trim() ?? '');
    const cleaned = censorProfanityHtml(sanitizeRichHtml(editor?.innerHTML ?? ''));
    const plain = (editor?.textContent ?? '').trim();
    if (title.length < 2) {
      titleEl?.focus();
      return;
    }
    if (plain.length < 5) {
      editor?.focus();
      return;
    }
    if (titleEl) titleEl.value = '';
    if (editor) editor.innerHTML = '';
    opts.onSubmitIdea(title, cleaned);
  });
}
