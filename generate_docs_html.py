#!/usr/bin/env python3
"""Regenerate static HTML renderings of CList's markdown docs, plus docs-index.html.

Pure-stdlib markdown -> HTML (no pip packages available on this host). Covers the
subset actually used across these docs: ATX headers, fenced code blocks, inline
code/bold/italic/strikethrough, links/images/autolinks, ordered/unordered lists
(nested), blockquotes, thematic breaks, and GFM pipe tables.

Run this after editing any .md file listed in DOC_SECTIONS below, or after adding/
removing a file from that list. Each source.md gets a source.html next to it (same
directory), with a link back to the raw .md and a link back to docs-index.html.

    python3 generate_docs_html.py
"""
import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent

# (section title, [relative .md paths from ROOT])
DOC_SECTIONS = [
    ("Start here", [
        "README.md",
        "docs/README.md",
        "docs/first-principles.md",
        "CLAUDE.md",
        "AGENTS.md",
    ]),
    ("Architecture & data model", [
        "docs/architecture.md",
        "docs/accounts-structure.md",
        "docs/data-contracts.md",
        "docs/storage-model.md",
        "docs/storage-architecture-plan.md",
        "docs/storage-migration-summary.md",
        "docs/collection-conceptual-model-v1.09.md",
        "docs/identification-model-v1.01.md",
        "docs/identity-did.md",
    ]),
    ("UI & editors", [
        "docs/ui_components.md",
        "docs/editors_structure.md",
        "docs/feed-structure.md",
        "docs/ui-logic-separation-plan.md",
    ]),
    ("Publishing, reading & collaboration", [
        "docs/adding-a-service.md",
        "docs/publish_structure.md",
        "docs/collection-publishing.md",
        "docs/reader-workflow.md",
        "docs/collaboration-workflows.md",
        "docs/annotations.md",
        "docs/p2p-chat.md",
        "docs/convergence.md",
    ]),
    ("Deployment, privacy & error handling", [
        "docs/deployment-configurations.md",
        "docs/privacy.md",
        "docs/error-handling.md",
        "docs/oauth-desktop-plan.md",
    ]),
    ("Testing", [
        "docs/testing.md",
        "tests/README.md",
    ]),
    ("AI agent instructions", [
        "docs/ai/first-principles.md",
        "docs/ai/model-principles.md",
        "docs/ai/publishing.md",
        "docs/ai/testing.md",
    ]),
    ("Sub-projects", [
        "slides/clist-slides-poc/README.md",
        "slides/clist-slides-poc/CATALOGS.md",
        "wordpress/author-did-feeds-v0.1.2/author-did-feeds/README.md",
    ]),
    ("Historical / superseded", [
        "pondering.md",
        "docs/account-migration.md",
        "clist-slides-poc/README.md",
    ]),
]

ALL_MD = [p for _, paths in DOC_SECTIONS for p in paths]


def extract_title(text, fallback):
    """First non-blank line, ATX '#' markers stripped if present. Some docs are
    missing the leading '#' on their title line entirely; using the first line
    regardless (rather than searching for the first '#...' anywhere) avoids
    picking up a later subheading as the title in that case."""
    for line in text.split('\n'):
        if line.strip():
            return re.sub(r'^#{1,6}\s*|[`*_]', '', line).strip()
    return fallback


# ---------------------------------------------------------------------------
# Inline-level rendering
# ---------------------------------------------------------------------------

def esc(s):
    return html.escape(s, quote=False)


_INLINE_CODE_RE = re.compile(r'(`+)(.+?)\1')
_IMAGE_RE = re.compile(r'!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)')
_LINK_RE = re.compile(r'\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)')
_AUTOLINK_RE = re.compile(r'<(https?://[^\s>]+)>')
_STRIKE_RE = re.compile(r'~~(.+?)~~')
_BOLD_RE = re.compile(r'(\*\*|__)(.+?)\1')
_ITALIC_RE = re.compile(r'(?<!\*)\*(?!\*)([^*\n]+?)\*(?!\*)|(?<![\w_])_(?!_)([^_\n]+?)_(?![\w_])')
_PLACEHOLDER_RE = re.compile(r'\x00(\d+)\x00')


def render_inline(text, href_rewriter):
    codes = []

    def stash_code(m):
        codes.append(m.group(2))
        return '\x00%d\x00' % (len(codes) - 1)

    text = _INLINE_CODE_RE.sub(stash_code, text)
    text = esc(text)

    def img_sub(m):
        alt, src, title = m.group(1), m.group(2), m.group(3)
        t = ' title="%s"' % esc(title) if title else ''
        return '<img src="%s" alt="%s"%s>' % (esc(href_rewriter(src)), esc(alt), t)

    text = _IMAGE_RE.sub(img_sub, text)

    def link_sub(m):
        label, href, title = m.group(1), m.group(2), m.group(3)
        t = ' title="%s"' % esc(title) if title else ''
        return '<a href="%s"%s>%s</a>' % (esc(href_rewriter(href)), t, label)

    text = _LINK_RE.sub(link_sub, text)
    text = _AUTOLINK_RE.sub(lambda m: '<a href="%s">%s</a>' % (esc(m.group(1)), esc(m.group(1))), text)
    text = _STRIKE_RE.sub(r'<del>\1</del>', text)
    text = _BOLD_RE.sub(r'<strong>\2</strong>', text)
    text = _ITALIC_RE.sub(lambda m: '<em>%s</em>' % (m.group(1) or m.group(2)), text)

    def restore_code(m):
        return '<code>%s</code>' % esc(codes[int(m.group(1))])

    return _PLACEHOLDER_RE.sub(restore_code, text)


# ---------------------------------------------------------------------------
# Block-level rendering
# ---------------------------------------------------------------------------

_HEADER_RE = re.compile(r'^(#{1,6})\s+(.*?)\s*#*\s*$')
_HR_RE = re.compile(r'^ {0,3}([-*_])(?: ?\1){2,}\s*$')
_UL_RE = re.compile(r'^([-*+])\s+(.*)$')
_OL_RE = re.compile(r'^(\d+)[.)]\s+(.*)$')
_TABLE_SEP_RE = re.compile(r'^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$')
_SLUG_STRIP_RE = re.compile(r'[`*_]')
_SLUG_PUNCT_RE = re.compile(r'[^\w\s-]')


def slugify(text, seen):
    s = _SLUG_STRIP_RE.sub('', text)
    s = re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', s)  # strip markdown links, keep label
    s = s.lower()
    s = _SLUG_PUNCT_RE.sub('', s)
    s = re.sub(r'\s+', '-', s.strip())
    base = s or 'section'
    if base in seen:
        seen[base] += 1
        base = '%s-%d' % (base, seen[base])
    else:
        seen[base] = 0
    return base


def is_list_line(line):
    stripped = line.lstrip(' ')
    return bool(_UL_RE.match(stripped) or _OL_RE.match(stripped))


def split_table_row(row):
    row = row.strip()
    if row.startswith('|'):
        row = row[1:]
    if row.endswith('|'):
        row = row[:-1]
    return [c.strip() for c in re.split(r'(?<!\\)\|', row)]


def render_table(lines, href_rewriter):
    header_cells = split_table_row(lines[0])
    sep_cells = split_table_row(lines[1])
    aligns = []
    for c in sep_cells:
        left, right = c.startswith(':'), c.endswith(':')
        aligns.append('center' if left and right else 'right' if right else 'left' if left else None)

    out = ['<table>', '<thead><tr>']
    for idx, cell in enumerate(header_cells):
        align = aligns[idx] if idx < len(aligns) else None
        style = ' style="text-align:%s"' % align if align else ''
        out.append('<th%s>%s</th>' % (style, render_inline(cell, href_rewriter)))
    out.append('</tr></thead><tbody>')
    for row in lines[2:]:
        if not row.strip():
            continue
        out.append('<tr>')
        for idx, cell in enumerate(split_table_row(row)):
            align = aligns[idx] if idx < len(aligns) else None
            style = ' style="text-align:%s"' % align if align else ''
            out.append('<td%s>%s</td>' % (style, render_inline(cell, href_rewriter)))
        out.append('</tr>')
    out.append('</tbody></table>')
    return ''.join(out)


def parse_list(lines, base_indent, href_rewriter):
    items = []
    i, n = 0, len(lines)
    first_num = None
    while i < n:
        line = lines[i]
        if not line.strip():
            i += 1
            continue
        indent = len(line) - len(line.lstrip(' '))
        stripped = line.lstrip(' ')
        m_ul = _UL_RE.match(stripped)
        m_ol = _OL_RE.match(stripped)
        if indent == base_indent and (m_ul or m_ol):
            ordered = bool(m_ol)
            text = m_ol.group(2) if m_ol else m_ul.group(2)
            if m_ol and first_num is None:
                first_num = m_ol.group(1)
            i += 1
            sub = []
            while i < n:
                nxt = lines[i]
                if not nxt.strip():
                    sub.append(nxt)
                    i += 1
                    continue
                nxt_indent = len(nxt) - len(nxt.lstrip(' '))
                if nxt_indent > base_indent:
                    sub.append(nxt)
                    i += 1
                    continue
                break
            items.append((ordered, text, sub))
        else:
            i += 1
    if not items:
        return ''
    ordered_flag = items[0][0]
    tag = 'ol' if ordered_flag else 'ul'
    start_attr = ''
    if ordered_flag and first_num and first_num != '1':
        start_attr = ' start="%s"' % first_num
    out = ['<%s%s>' % (tag, start_attr)]
    for ordered, text, sub in items:
        item_html = render_inline(text, href_rewriter)
        while sub and not sub[-1].strip():
            sub.pop()
        if sub:
            candidates = [len(l) - len(l.lstrip(' ')) for l in sub if l.strip()]
            nested_base = min(candidates) if candidates else 0
            first_sub = next((l for l in sub if l.strip()), '')
            if is_list_line(first_sub):
                item_html += parse_list(sub, nested_base, href_rewriter)
            else:
                cont_text = ' '.join(l.strip() for l in sub if l.strip())
                item_html += ' ' + render_inline(cont_text, href_rewriter)
        out.append('<li>%s</li>' % item_html)
    out.append('</%s>' % tag)
    return ''.join(out)


def render_blocks(lines, href_rewriter, seen_slugs, code_blocks):
    out = []
    i, n = 0, len(lines)
    while i < n:
        line = lines[i]
        if not line.strip():
            i += 1
            continue

        code_m = re.match(r'^\x01(\d+)\x01$', line.strip())
        if code_m:
            lang, content = code_blocks[int(code_m.group(1))]
            cls = ' class="language-%s"' % esc(lang) if lang else ''
            out.append('<pre><code%s>%s</code></pre>' % (cls, esc(content)))
            i += 1
            continue

        h_m = _HEADER_RE.match(line)
        if h_m:
            level = len(h_m.group(1))
            text = h_m.group(2)
            slug = slugify(text, seen_slugs)
            out.append('<h%d id="%s">%s</h%d>' % (level, slug, render_inline(text, href_rewriter), level))
            i += 1
            continue

        if _HR_RE.match(line):
            out.append('<hr>')
            i += 1
            continue

        if line.lstrip().startswith('>'):
            quote_lines = []
            while i < n and lines[i].lstrip().startswith('>'):
                stripped = lines[i].lstrip()[1:]
                if stripped.startswith(' '):
                    stripped = stripped[1:]
                quote_lines.append(stripped)
                i += 1
            out.append('<blockquote>%s</blockquote>' % render_blocks(quote_lines, href_rewriter, seen_slugs, code_blocks))
            continue

        if '|' in line and i + 1 < n and _TABLE_SEP_RE.match(lines[i + 1]) and '|' in lines[i + 1]:
            table_lines = [line, lines[i + 1]]
            i += 2
            while i < n and lines[i].strip() and '|' in lines[i]:
                table_lines.append(lines[i])
                i += 1
            out.append(render_table(table_lines, href_rewriter))
            continue

        if is_list_line(line.lstrip(' ')):
            run = []
            while i < n:
                cur = lines[i]
                if not cur.strip():
                    k = i + 1
                    if k < n and lines[k].strip() and (lines[k].startswith(' ') or is_list_line(lines[k].lstrip(' '))):
                        run.append(cur)
                        i += 1
                        continue
                    break
                if is_list_line(cur.lstrip(' ')) or cur.startswith(' ') or cur.startswith('\t'):
                    run.append(cur)
                    i += 1
                    continue
                break
            out.append(parse_list(run, 0, href_rewriter))
            continue

        # paragraph: consume until a blank line or a line starting a different block
        para = [line]
        i += 1
        while i < n:
            nxt = lines[i]
            if not nxt.strip():
                break
            if (_HEADER_RE.match(nxt) or _HR_RE.match(nxt) or nxt.lstrip().startswith('>')
                    or is_list_line(nxt.lstrip(' ')) or re.match(r'^\x01(\d+)\x01$', nxt.strip())):
                break
            para.append(nxt)
            i += 1
        text = ' '.join(l.strip() for l in para)
        out.append('<p>%s</p>' % render_inline(text, href_rewriter))
    return '\n'.join(out)


_FENCE_RE = re.compile(r'^(`{3,}|~{3,})\s*([a-zA-Z0-9_+-]*)\s*$')


def extract_code_fences(text):
    lines = text.split('\n')
    out_lines = []
    code_blocks = []
    i, n = 0, len(lines)
    while i < n:
        m = _FENCE_RE.match(lines[i])
        if m:
            fence, lang = m.group(1), m.group(2)
            i += 1
            content_lines = []
            while i < n and not lines[i].startswith(fence[0] * len(fence)):
                content_lines.append(lines[i])
                i += 1
            if i < n:
                i += 1  # consume closing fence
            code_blocks.append((lang, '\n'.join(content_lines)))
            out_lines.append('\x01%d\x01' % (len(code_blocks) - 1))
        else:
            out_lines.append(lines[i])
            i += 1
    return out_lines, code_blocks


def md_to_html_body(md_text, href_rewriter):
    lines, code_blocks = extract_code_fences(md_text)
    return render_blocks(lines, href_rewriter, {}, code_blocks)


# ---------------------------------------------------------------------------
# Page assembly
# ---------------------------------------------------------------------------

PAGE_TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title} — CList docs</title>
<link rel="stylesheet" href="{css_path}">
<style>
.container {{ width: 80%%; max-width: 900px; }}
.doc-nav {{ font-size: 0.9em; margin-bottom: 14px; }}
.doc-nav a {{ margin-right: 14px; }}
pre {{ background: #f0f0f0; padding: 10px 12px; border-radius: 5px; overflow-x: auto; }}
pre code {{ background: none; padding: 0; }}
table {{ border-collapse: collapse; width: 100%%; margin: 12px 0; }}
th, td {{ border: 1px solid #ddd; padding: 6px 10px; text-align: left; vertical-align: top; }}
th {{ background: #f4f4f4; }}
blockquote {{ border-left: 4px solid var(--highlight-color); margin: 10px 0; padding: 4px 14px; color: #555; background: #fafafa; }}
h1, h2, h3, h4, h5, h6 {{ text-align: left; }}
p {{ padding: 4px 10px; }}
</style>
</head>
<body>
<div class="container">
<div class="doc-nav"><a href="{index_href}">&larr; Documentation index</a><a href="{source_href}">View source (.md)</a></div>
{body}
</div>
</body>
</html>
"""


def build_href_rewriter(src_path, md_to_html):
    src_dir = src_path.parent

    def rewriter(href):
        if re.match(r'^[a-zA-Z][a-zA-Z0-9+.-]*:', href) or href.startswith('#'):
            return href
        path_part, _, frag = href.partition('#')
        if not path_part:
            return href
        if path_part.endswith('.md'):
            try:
                target = (src_dir / path_part).resolve()
            except OSError:
                return href
            if target in md_to_html:
                html_target = md_to_html[target]
                rel_href = __import__('os').path.relpath(html_target, src_dir)
                return rel_href + ('#' + frag if frag else '')
        return href

    return rewriter


def main():
    md_paths = [ROOT / p for p in ALL_MD]
    md_to_html = {p.resolve(): p.with_suffix('.html') for p in md_paths}
    index_path = ROOT / "docs-index.html"

    for src in md_paths:
        if not src.exists():
            print("MISSING: %s" % src)
            continue
        text = src.read_text(encoding='utf-8')
        rewriter = build_href_rewriter(src, md_to_html)
        body = md_to_html_body(text, rewriter)
        title = extract_title(text, src.stem)
        out_path = src.with_suffix('.html')
        rel_to_root = __import__('os').path.relpath(index_path, out_path.parent)
        rel_to_src = src.name
        page = PAGE_TEMPLATE.format(
            title=esc(title),
            css_path=__import__('os').path.relpath(ROOT / "css" / "docs.css", out_path.parent),
            index_href=rel_to_root,
            source_href=rel_to_src,
            body=body,
        )
        out_path.write_text(page, encoding='utf-8')
        print("wrote %s" % out_path.relative_to(ROOT))

    build_index(md_to_html)


def build_index(md_to_html):
    index_path = ROOT / "docs-index.html"
    sections_html = []
    for title, paths in DOC_SECTIONS:
        items = []
        for rel in paths:
            src = ROOT / rel
            html_rel = src.with_suffix('.html')
            if not html_rel.exists():
                continue
            text = src.read_text(encoding='utf-8') if src.exists() else ''
            label = extract_title(text, src.stem)
            href = __import__('os').path.relpath(html_rel, ROOT)
            md_href = __import__('os').path.relpath(src, ROOT)
            items.append(
                '<li><a href="%s">%s</a> <span class="src-path">(%s &middot; <a href="%s">.md</a>)</span></li>'
                % (esc(href), esc(label), esc(rel), esc(md_href))
            )
        if items:
            sections_html.append('<h2>%s</h2>\n<ul class="doc-list">\n%s\n</ul>' % (esc(title), '\n'.join(items)))

    body = (
        '<h1>CList documentation</h1>\n'
        '<p>All of CList\'s markdown documentation, rendered as HTML and grouped by '
        'topic. Each entry links to the rendered page; the small link beside it opens '
        'the raw <code>.md</code> source.</p>\n'
        + '\n'.join(sections_html)
    )
    page = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>CList documentation</title>
<link rel="stylesheet" href="css/docs.css">
<style>
.container { width: 80%%; max-width: 900px; }
.doc-list { list-style: none; padding-left: 0; }
.doc-list li { padding: 6px 0; border-bottom: 1px solid #eee; }
.src-path { color: #888; font-size: 0.85em; }
h2 { text-align: left; margin-top: 28px; border-bottom: 2px solid var(--highlight-color); padding-bottom: 4px; }
</style>
</head>
<body>
<div class="container">
%s
</div>
</body>
</html>
""" % body
    index_path.write_text(page, encoding='utf-8')
    print("wrote %s" % index_path.relative_to(ROOT))


if __name__ == '__main__':
    main()
