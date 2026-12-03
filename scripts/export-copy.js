'use strict';

/**
 * Exports every piece of copy on the site into two editable files:
 *
 *   content/site-copy.md    readable, section by section
 *   content/site-copy.csv   same rows, opens in Excel (UTF-8 BOM)
 *
 * Bilingual strings come from the +t('English', '中文') calls in the Pug
 * sources. Fixed strings (author lists, journal names, DOIs, years) are
 * listed in FIXED below, because they are shared by both languages.
 *
 * Run: npm run export:copy
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PUG = [
    'src/pug/index.pug',
    'src/pug/includes/bs-modal.pug',
    'src/pug/includes/sayings-modal.pug'
];

// Section labels keyed by the line marker that starts them.
const MARKERS = [
    [/^\s+nav#mainNav/, '01 · 导航 Navigation'],
    [/^\s+header\.masthead/, '02 · 首屏 Hero'],
    [/^\s+section#about/, '03 · 关于 About'],
    [/^\s+section#research/, '04 · 研究方向 Research'],
    [/^\s+section#publications/, '05 · 论文 Publications'],
    [/^\s+section#education/, '06 · 教育 Education'],
    [/^\s+section#fieldwork/, '07 · 观测 Fieldwork'],
    [/^\s+section#contact/, '08 · 联系 Contact'],
    [/^\s+footer\.footer/, '09 · 页脚 Footer'],
    [/^\s+script\(type='application\/ld\+json'\)/, '10 · 页面信息 Meta']
];

const MODAL_LABELS = {
    'bs-modal.pug': '11 · 弹窗 B.S. Beside Science',
    'sayings-modal.pug': '12 · 弹窗 Sayings to Live By'
};

// Strings that are not bilingual (shared by both languages), with a note.
const FIXED = [
    ['10 · 页面信息 Meta', 'Xiaoluan Yan · 严啸峦 | Physical Oceanography', '浏览器标签页标题（index.pug:17）'],
    ['10 · 页面信息 Meta', 'Xiaoluan Yan (严啸峦) — postdoctoral researcher in physical oceanography at the Institute of Oceanology, Chinese Academy of Sciences. Tropical zonal jets, intermediate currents and deep-sea observations.', '搜索摘要 meta description（index.pug:11）'],
    ['01 · 导航 Navigation', 'XY', '左上角圆形标记（index.pug:75）'],
    ['01 · 导航 Navigation', '中文', '语言按钮英文版显示的文字（index.pug:82）'],
    ['01 · 导航 Navigation', 'EN', '语言按钮中文版显示的文字（index.pug:83）'],
    ['01 · 导航 Navigation', 'Menu', '手机端菜单按钮（index.pug:85）'],
    ['05 · 论文 Publications', 'Yan, X., Zhang, L., & Hui, Y.', '论文 1 作者（index.pug:229）自己的名字用 <strong> 加粗'],
    ['05 · 论文 Publications', 'Geophysical Research Letters', '论文 1 期刊（index.pug:231）'],
    ['05 · 论文 Publications', ', 53(23), e2025GL121464.', '论文 1 卷期页（index.pug:232）'],
    ['05 · 论文 Publications', 'doi:10.1029/2025GL121464', '论文 1 DOI 显示文字（index.pug:236）链接地址另在 href 里'],
    ['05 · 论文 Publications', 'Li, Z., Zhang, L., Li, M., Song, W., Yan, X., & Qu, T.', '论文 2 作者（index.pug:243）'],
    ['05 · 论文 Publications', 'Deep Sea Research Part II: Topical Studies in Oceanography', '论文 2 期刊（index.pug:245）'],
    ['05 · 论文 Publications', ', 229, 105686.', '论文 2 卷期页（index.pug:246）'],
    ['05 · 论文 Publications', 'doi:10.1016/j.dsr2.2026.105686', '论文 2 DOI 显示文字（index.pug:248）'],
    ['05 · 论文 Publications', 'Yan, X., Zhang, L., Hui, Y., & Wang, F.', '论文 3 作者（index.pug:247）自己的名字用 <strong> 加粗'],
    ['05 · 论文 Publications', 'Journal of Geophysical Research: Oceans', '论文 3 期刊（index.pug:257）'],
    ['05 · 论文 Publications', ', 130, e2024JC021960.', '论文 3 卷期页（index.pug:258）'],
    ['05 · 论文 Publications', 'doi:10.1029/2024JC021960', '论文 3 DOI 显示文字（index.pug:262）'],
    ['05 · 论文 Publications', '张璇, 刘增宏, 陈朝晖, 任翀, 熊海霞, 高志远, 严啸峦, 张林林', '论文 4 作者（index.pug:269）'],
    ['05 · 论文 Publications', '海洋学研究', '论文 4 期刊（index.pug:271）'],
    ['05 · 论文 Publications', ', 43(1), 14–21.', '论文 4 卷期页（index.pug:272）'],
    ['05 · 论文 Publications', 'doi:10.3969/j.issn.1001-909X.2025.01.002', '论文 4 DOI 显示文字（index.pug:274）'],
    ['06 · 教育 Education', '2016 / 2019', '时间线圆圈起始年份（index.pug:340-342）'],
    ['06 · 教育 Education', '2019 / 2020', '时间线圆圈（index.pug:355-357）'],
    ['06 · 教育 Education', '2021 / 2025', '时间线圆圈（index.pug:370-372）'],
    ['06 · 教育 Education', '2025 / now', '时间线圆圈（index.pug:385-387），中文版同样是 now'],
    ['08 · 联系 Contact', 'yanxl@qdio.ac.cn', '邮箱文字（index.pug:452）'],
    ['08 · 联系 Contact', 'ResearchGate', '卡片标题（index.pug:458）'],
    ['08 · 联系 Contact', 'ORCID', '卡片标题（index.pug:464）'],
    ['08 · 联系 Contact', '0009-0009-7668-7885', 'ORCID 号（index.pug:466）'],
    ['09 · 页脚 Footer', '© 2026', '版权年份（index.pug:482）']
];

function unescapeJs(str) {
    return str
        .replace(/\\'/g, "'")
        .replace(/\\\\/g, '\\')
        .replace(/&amp;/g, '&');
}

function escapeMd(text) {
    return String(text).replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function csvCell(value) {
    const v = String(value === undefined || value === null ? '' : value);
    return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
}

function collect() {
    const rows = [];
    const T_RE = /\+t\(\s*'((?:[^'\\\n]|\\.)*)'\s*,\s*'((?:[^'\\\n]|\\.)*)'\s*\)/g;

    for (const rel of PUG) {
        const abs = path.join(ROOT, rel);
        const src = fs.readFileSync(abs, 'utf8');
        const lines = src.split('\n');

        const modalLabel =
            MODAL_LABELS[path.basename(rel)] || null;

        // section per line
        const sectionOf = new Array(lines.length).fill(modalLabel || '');
        if (!modalLabel) {
            let current = '';
            lines.forEach((line, i) => {
                for (const [re, label] of MARKERS) {
                    if (re.test(line)) {
                        current = label;
                        break;
                    }
                }
                sectionOf[i] = current;
            });
        }

        let m;
        while ((m = T_RE.exec(src)) !== null) {
            const line = src.slice(0, m.index).split('\n').length;
            rows.push({
                section: sectionOf[line - 1] || '(未分类)',
                en: unescapeJs(m[1]),
                zh: unescapeJs(m[2]),
                where: rel.replace('src/pug/', '') + ':' + line,
                note: ''
            });
        }
    }

    // merge in fixed strings, keeping the section order
    for (const [section, text, note] of FIXED) {
        rows.push({ section, en: text, zh: '', where: '', note: note, fixed: true });
    }

    const order = [];
    rows.forEach((r) => {
        if (order.indexOf(r.section) === -1) order.push(r.section);
    });
    order.sort();

    return { rows, order };
}

const { rows, order } = collect();

// ---- CSV ------------------------------------------------------------------
const csv = [['编号', '区块', 'English', '中文', '源码位置', '备注'].map(csvCell).join(',')];
let n = 0;
for (const section of order) {
    rows
        .filter((r) => r.section === section)
        .forEach((r) => {
            n += 1;
            csv.push(
                [
                    String(n).padStart(3, '0'),
                    section,
                    r.en,
                    r.zh,
                    r.where,
                    r.note
                ]
                    .map(csvCell)
                    .join(',')
            );
        });
}

fs.mkdirSync(path.join(ROOT, 'content'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'content/site-copy.csv'), '\ufeff' + csv.join('\r\n') + '\r\n', 'utf8');

// ---- Markdown -------------------------------------------------------------
const md = [];
md.push('# 网站文案清单 / Site copy');
md.push('');
md.push('> 由 `npm run export:copy` 从 `src/pug/` 自动生成，**不要直接改这个文件**——改 `content/site-copy.csv`');
md.push('> 或把修改后的表格发回来，我按编号回填到源码。');
md.push('>');
md.push('> 每条都标了源码位置，想自己动手也可以照着 `index.pug` 的行号改。');
md.push('> 「固定文本」是两种语言共用的内容（作者、期刊、DOI、年份），改一处两种语言都变。');
md.push('');
md.push('共 ' + rows.length + ' 条：' + rows.filter((r) => !r.fixed).length + ' 条双语 + ' + rows.filter((r) => r.fixed).length + ' 条固定文本。');
md.push('');

let idx = 0;
for (const section of order) {
    const items = rows.filter((r) => r.section === section);
    if (!items.length) continue;
    md.push('---');
    md.push('');
    md.push('## ' + section);
    md.push('');
    items.forEach((r) => {
        idx += 1;
        md.push('**' + String(idx).padStart(3, '0') + '**' + (r.note ? '　<sub>' + escapeMd(r.note) + '</sub>' : ''));
        md.push('');
        if (r.fixed) {
            md.push('- ' + r.en);
        } else {
            md.push('- EN：' + r.en);
            md.push('- 中：' + r.zh);
            md.push('- 位置：`' + r.where + '`');
        }
        md.push('');
    });
}

fs.writeFileSync(path.join(ROOT, 'content/site-copy.md'), md.join('\n'), 'utf8');

const bilingual = rows.filter((r) => !r.fixed).length;
console.log(`exported ${rows.length} rows (${bilingual} bilingual, ${rows.length - bilingual} fixed) to content/`);
