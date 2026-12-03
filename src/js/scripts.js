//
// Scripts
//

// ---------------------------------------------------------------------------
// Language switch
//
// All copy on the page exists twice, as .lang-en / .lang-zh spans, so switching
// is a single class on <html> — no content is re-rendered.
//
// This runs immediately instead of waiting for DOMContentLoaded: the script tag
// sits at the end of <body> so the button already exists, and the Font Awesome
// CDN script in <head> can hold DOMContentLoaded back for seconds.
// ---------------------------------------------------------------------------

const langToggle = document.getElementById('langToggle');

const currentLang = () =>
    document.documentElement.classList.contains('lang-zh') ? 'zh' : 'en';

const applyLang = (lang) => {
    document.documentElement.classList.toggle('lang-zh', lang === 'zh');
    document.documentElement.setAttribute('lang', lang === 'zh' ? 'zh-CN' : 'en');
    try {
        localStorage.setItem('xy-lang', lang);
    } catch (e) {
        /* private mode — the choice just won't persist */
    }
    if (langToggle) {
        langToggle.setAttribute(
            'aria-label',
            lang === 'zh' ? 'Switch to English' : '切换到中文'
        );
    }
};

if (langToggle) {
    applyLang(currentLang());
    langToggle.addEventListener('click', () => {
        applyLang(currentLang() === 'zh' ? 'en' : 'zh');
    });
}

window.addEventListener('DOMContentLoaded', (event) => {
    // Navbar shrink function
    var navbarShrink = function () {
        const navbarCollapsible = document.body.querySelector('#mainNav');
        if (!navbarCollapsible) {
            return;
        }
        if (window.scrollY === 0) {
            navbarCollapsible.classList.remove('navbar-shrink');
        } else {
            navbarCollapsible.classList.add('navbar-shrink');
        }
    };

    // Shrink the navbar
    navbarShrink();

    // Shrink the navbar when page is scrolled
    document.addEventListener('scroll', navbarShrink);

    // Activate Bootstrap scrollspy on the main nav element
    const mainNav = document.body.querySelector('#mainNav');
    if (mainNav) {
        new bootstrap.ScrollSpy(document.body, {
            target: '#mainNav',
            rootMargin: '0px 0px -40%'
        });
    }

    // Collapse responsive navbar when toggler is visible
    const navbarToggler = document.body.querySelector('.navbar-toggler');
    const responsiveNavItems = [].slice.call(
        document.querySelectorAll('#navbarResponsive .nav-link')
    );
    responsiveNavItems.map(function (responsiveNavItem) {
        responsiveNavItem.addEventListener('click', () => {
            if (
                navbarToggler &&
                window.getComputedStyle(navbarToggler).display !== 'none'
            ) {
                navbarToggler.click();
            }
        });
    });
});

// ---------------------------------------------------------------------------
// B.S. → Sayings to Live By
//
// The modal body is rendered from content/sayings-to-live-by.md at runtime, so
// the text stays in one plain markdown file. Only the small subset used by that
// file is supported: headings, blockquotes with an attribution line, lists,
// horizontal rules, bold / italic / code / links.
// ---------------------------------------------------------------------------

const SAYINGS_URL = 'assets/sayings-to-live-by.md';
let sayingsHtml = null;

const escapeHtml = (s) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const renderInline = (s) =>
    escapeHtml(s)
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|[\s(])\*([^*]+)\*/g, '$1<em>$2</em>')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

const renderMarkdown = (md) => {
    const lines = md.replace(/\r\n/g, '\n').split('\n');
    const out = [];
    let i = 0;
    let skippedTitle = false;

    while (i < lines.length) {
        const line = lines[i];

        if (!line.trim()) {
            i += 1;
            continue;
        }

        if (/^-{3,}\s*$/.test(line)) {
            out.push('<hr>');
            i += 1;
            continue;
        }

        const heading = /^(#{1,4})\s+(.*)$/.exec(line);
        if (heading) {
            // The modal already shows the title, so drop the document's own H1
            if (heading[1].length === 1 && !skippedTitle) {
                skippedTitle = true;
                i += 1;
                continue;
            }
            skippedTitle = true;
            out.push(`<h${heading[1].length}>${renderInline(heading[2])}</h${heading[1].length}>`);
            i += 1;
            continue;
        }

        if (/^>\s?/.test(line)) {
            const buf = [];
            while (i < lines.length && /^>\s?/.test(lines[i])) {
                buf.push(lines[i].replace(/^>\s?/, ''));
                i += 1;
            }

            // Blank `>` lines split the quote into paragraphs, so the same line
            // can be shown in several languages inside a single block.
            const groups = [];
            let current = [];
            buf.forEach((raw) => {
                if (!raw.trim()) {
                    if (current.length) {
                        groups.push(current);
                        current = [];
                    }
                } else {
                    current.push(raw);
                }
            });
            if (current.length) groups.push(current);

            // A trailing dash line — its own paragraph or the last line of one —
            // becomes the citation
            let citation = '';
            const lastGroup = groups[groups.length - 1];
            if (lastGroup && lastGroup.length) {
                const lastLine = lastGroup[lastGroup.length - 1];
                if (/^[—–-]\s*/.test(lastLine)) {
                    citation = lastLine.replace(/^[—–-]\s*/, '');
                    lastGroup.pop();
                    if (!lastGroup.length) groups.pop();
                }
            }

            const body = groups
                .map((group) => '<p>' + renderInline(group.join(' ').trim()) + '</p>')
                .join('');

            out.push(
                '<blockquote>' +
                    body +
                    (citation ? '<cite>' + renderInline(citation) + '</cite>' : '') +
                    '</blockquote>'
            );
            continue;
        }

        if (/^[-*]\s+/.test(line)) {
            const items = [];
            while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
                items.push(lines[i].replace(/^[-*]\s+/, ''));
                i += 1;
            }
            out.push('<ul>' + items.map((t) => '<li>' + renderInline(t) + '</li>').join('') + '</ul>');
            continue;
        }

        const para = [];
        while (
            i < lines.length &&
            lines[i].trim() &&
            !/^(>|#{1,4}\s|[-*]\s|-{3,}\s*$)/.test(lines[i])
        ) {
            para.push(lines[i]);
            i += 1;
        }
        out.push('<p>' + renderInline(para.join(' ')) + '</p>');
    }

    return out.join('\n');
};

const sayingsBody = document.getElementById('sayingsBody');
const sayingsTrigger = document.getElementById('sayingsTrigger');
const sayingsModalEl = document.getElementById('sayingsModal');

const fillSayings = () => {
    if (!sayingsBody) return;

    if (sayingsHtml) {
        sayingsBody.innerHTML = sayingsHtml;
        return;
    }

    fetch(SAYINGS_URL)
        .then((response) => {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.text();
        })
        .then((md) => {
            sayingsHtml = renderMarkdown(md);
            sayingsBody.innerHTML = sayingsHtml;
        })
        .catch(() => {
            const zh = document.documentElement.classList.contains('lang-zh');
            sayingsBody.innerHTML =
                '<p class="text-muted">' +
                (zh ? '内容暂时无法载入。' : 'The text could not be loaded.') +
                '</p>';
        });
};

// The B.S. modal is open when this fires, so close it first and only then show
// the sayings window — two stacked modals look broken with this theme.
if (sayingsTrigger && sayingsModalEl) {
    sayingsTrigger.addEventListener('click', (event) => {
        event.preventDefault();
        if (typeof bootstrap === 'undefined') return;

        fillSayings();

        const showSayings = () =>
            bootstrap.Modal.getOrCreateInstance(sayingsModalEl).show();

        const bsEl = document.getElementById('bsModal');
        const bsInstance = bsEl ? bootstrap.Modal.getInstance(bsEl) : null;

        if (bsInstance) {
            bsEl.addEventListener('hidden.bs.modal', showSayings, { once: true });
            bsInstance.hide();
        } else {
            showSayings();
        }
    });
}
