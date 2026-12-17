"""Minimal but correct CSS tokenizer: handles comments, strings, nested at-rules."""
import re

def parse(text):
    """Yield (selector_group, decls_text, line_no, at_context) for every style rule."""
    i, n = 0, len(text)
    line = 1
    stack = []          # at-rule context
    buf = []            # current selector/prelude accumulation
    buf_start_line = 1
    out = []

    def flush_buf():
        buf.clear()

    while i < n:
        c = text[i]
        if c == '\n':
            line += 1; buf.append(c); i += 1; continue
        # comment
        if c == '/' and i + 1 < n and text[i+1] == '*':
            j = text.find('*/', i + 2)
            if j == -1: j = n
            line += text.count('\n', i, j)
            i = j + 2
            continue
        # string
        if c in '"\'':
            q = c; j = i + 1
            while j < n:
                if text[j] == '\\': j += 2; continue
                if text[j] == q: break
                j += 1
            buf.append(text[i:j+1])
            line += text.count('\n', i, j)
            i = j + 1
            continue
        if c == '{':
            prelude = ''.join(buf).strip()
            buf_start_line = line - prelude.count('\n')
            # find matching close, respecting nesting/comments/strings
            depth = 1; j = i + 1; body_start = j
            while j < n and depth:
                cj = text[j]
                if cj == '/' and j+1 < n and text[j+1] == '*':
                    k = text.find('*/', j+2); j = (k if k != -1 else n) + 2; continue
                if cj in '"\'':
                    q = cj; k = j+1
                    while k < n:
                        if text[k] == '\\': k += 2; continue
                        if text[k] == q: break
                        k += 1
                    j = k + 1; continue
                if cj == '{': depth += 1
                elif cj == '}': depth -= 1
                j += 1
            body = text[body_start:j-1]
            if prelude.startswith('@'):
                name = prelude.split()[0].lower()
                if name in ('@media', '@supports', '@layer', '@container', '@scope'):
                    stack.append(prelude)
                    for r in parse(body):
                        sel, d, ln, ctx = r
                        out.append((sel, d, ln + line - 1, [prelude] + ctx))
                    stack.pop()
                # @keyframes/@font-face: skip entirely
            elif prelude:
                out.append((prelude, body, buf_start_line, []))
            line += text.count('\n', i, j)
            i = j
            flush_buf()
            continue
        if c == '}':
            i += 1; flush_buf(); continue
        if c == ';' and not buf_has_content(buf):
            i += 1; flush_buf(); continue
        buf.append(c); i += 1
    return out

def buf_has_content(buf):
    return bool(''.join(buf).strip())

def decls(body):
    """Parse a declaration block into [(prop, value, important)]."""
    res = []
    i, n = 0, len(body)
    cur = []
    depth = 0
    while i < n:
        c = body[i]
        if c == '/' and i+1 < n and body[i+1] == '*':
            j = body.find('*/', i+2); i = (j if j != -1 else n) + 2; continue
        if c in '"\'':
            q = c; j = i+1
            while j < n:
                if body[j] == '\\': j += 2; continue
                if body[j] == q: break
                j += 1
            cur.append(body[i:j+1]); i = j+1; continue
        if c == '(': depth += 1
        elif c == ')': depth -= 1
        if c == ';' and depth == 0:
            _add(res, ''.join(cur)); cur = []; i += 1; continue
        cur.append(c); i += 1
    _add(res, ''.join(cur))
    return res

def _add(res, chunk):
    chunk = chunk.strip()
    if not chunk or ':' not in chunk: return
    prop, _, val = chunk.partition(':')
    prop = prop.strip().lower(); val = val.strip()
    imp = False
    if val.lower().endswith('!important'):
        imp = True
        val = val[:val.lower().rfind('!important')].strip()
    if prop:
        res.append((prop, val, imp))

PSEUDO_EL = re.compile(r'::[\w-]+|:(?:before|after|first-line|first-letter)\b', re.I)

def split_group(sel):
    """Split a selector group on top-level commas."""
    parts, cur, depth, i, n = [], [], 0, 0, len(sel)
    while i < n:
        c = sel[i]
        if c in '([': depth += 1
        elif c in ')]': depth -= 1
        if c == ',' and depth == 0:
            parts.append(''.join(cur).strip()); cur = []; i += 1; continue
        cur.append(c); i += 1
    if ''.join(cur).strip(): parts.append(''.join(cur).strip())
    return parts

def specificity(sel):
    """Return (a,b,c) for a single (non-group) selector."""
    s = sel
    a = b = c = 0
    # :where() contributes nothing - strip it (and its contents)
    def strip_func(s, name, contributes):
        out = []
        i = 0
        low = s.lower()
        while i < len(s):
            idx = low.find(name, i)
            if idx == -1:
                out.append(s[i:]); break
            out.append(s[i:idx])
            j = idx + len(name); depth = 1
            while j < len(s) and depth:
                if s[j] == '(': depth += 1
                elif s[j] == ')': depth -= 1
                j += 1
            inner = s[idx+len(name):j-1]
            if contributes:
                best = (0,0,0)
                for p in split_group(inner):
                    sp = specificity(p)
                    if sp > best: best = sp
                out.append(f'\x00{best[0]}_{best[1]}_{best[2]}\x00')
            i = j
            low = s.lower()
        return ''.join(out)
    s = strip_func(s, ':where(', False)
    s = strip_func(s, ':not(', True)
    s = strip_func(s, ':is(', True)
    s = strip_func(s, ':matches(', True)
    s = strip_func(s, ':has(', True)
    for m in re.finditer(r'\x00(\d+)_(\d+)_(\d+)\x00', s):
        a += int(m.group(1)); b += int(m.group(2)); c += int(m.group(3))
    s = re.sub(r'\x00[\d_]+\x00', ' ', s)
    # pseudo-elements first (count as element)
    c += len(re.findall(r'::[\w-]+', s))
    s = re.sub(r'::[\w-]+', ' ', s)
    for leg in ('before','after','first-line','first-letter'):
        n_ = len(re.findall(r':' + leg + r'\b', s, re.I))
        c += n_
        s = re.sub(r':' + leg + r'\b', ' ', s, flags=re.I)
    a += len(re.findall(r'#[\w-]+', s)); s = re.sub(r'#[\w-]+', ' ', s)
    b += len(re.findall(r'\[[^\]]*\]', s)); s = re.sub(r'\[[^\]]*\]', ' ', s)
    b += len(re.findall(r'\.[\w-]+', s)); s = re.sub(r'\.[\w-]+', ' ', s)
    b += len(re.findall(r':[\w-]+(?:\([^)]*\))?', s)); s = re.sub(r':[\w-]+(?:\([^)]*\))?', ' ', s)
    c += len(re.findall(r'(?<![\w-])[a-zA-Z][\w-]*', s))
    return (a, b, c)
