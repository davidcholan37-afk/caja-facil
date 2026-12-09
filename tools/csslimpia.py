# Limpia src/style.css de lo que NUNCA puede verse (mega optimización, 8 dic 2026). Lo demuestra sin depender de qué
# pantallas se prueben: una declaración de la regla A se quita solo si, para cada propiedad que pone, otra regla B
#   · pone esa misma propiedad con un valor que Chrome acepta (y nada tan nuevo que un Chrome viejo no lo entienda: dvh,
#     color-mix, text-wrap, mask…; ni :has() si A no lo usa),
#   · se aplica SIEMPRE que se aplica A (su @media se cumple cuando se cumple el de A; cada selector de A tiene uno de B
#     que coincide con todo lo que coincide aquel, mismo pseudo-elemento) y
#   · le gana en la cascada (!important contra normal; o igual importancia y más especificidad, o igual y va después).
# También quita de una lista «a, b {…}» el selector con el que ninguna declaración de la regla gana nunca.
# Comentarios y formato del resto quedan igual. Necesita Python con Playwright (Chrome calcula especificidades y qué
# propiedades largas pone cada atajo). Uso, desde la raíz:  python3 tools/csslimpia.py  (o: … entrada.css salida.css)
# Después: sh build.sh y comparar el estilo calculado de todas las pantallas (así se verificó el 8 dic: 0 diferencias).
import os, sys, re
from collections import defaultdict
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'src', 'style.css')
OUTF = sys.argv[2] if len(sys.argv) > 2 else SRC
AN_JS = r"""(() => {
  function splitTop(s, ch) { const out = []; let d = 0, q = null, st = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === "\\") { i++; continue; } if (c === q) q = null; continue; } if (c === '"' || c === "'") { q = c; continue; } if (c === "(" || c === "[") d++; else if (c === ")" || c === "]") d--; else if (c === ch && d === 0) { out.push(s.slice(st, i)); st = i + 1; } } out.push(s.slice(st)); return out.map((x) => x.trim()).filter(Boolean); }
  const add = (x, y) => [x[0] + y[0], x[1] + y[1], x[2] + y[2]];
  const gt = (x, y) => x[0] !== y[0] ? x[0] > y[0] : x[1] !== y[1] ? x[1] > y[1] : x[2] > y[2];
  const maxOf = (list) => splitTop(list, ",").map(spec).reduce((m, x) => (gt(x, m) ? x : m), [0, 0, 0]);
  function spec(s) {
    let r = [0, 0, 0], i = 0; const n = s.length;
    const ident = () => { const st = i; while (i < n && /[\w\- -￿\\]/.test(s[i])) { if (s[i] === "\\") i++; i++; } return s.slice(st, i); };
    const paren = () => { let d = 0, st = i + 1, q = null; for (; i < n; i++) { const c = s[i]; if (q) { if (c === "\\") { i++; continue; } if (c === q) q = null; continue; } if (c === '"' || c === "'") { q = c; continue; } if (c === "(") d++; else if (c === ")") { d--; if (!d) { i++; return s.slice(st, i - 1); } } } return s.slice(st); };
    while (i < n) {
      const c = s[i];
      if (c === "#") { i++; ident(); r[0]++; continue; }
      if (c === ".") { i++; ident(); r[1]++; continue; }
      if (c === "[") { let q = null; for (; i < n; i++) { const d = s[i]; if (q) { if (d === "\\") { i++; continue; } if (d === q) q = null; continue; } if (d === '"' || d === "'") { q = d; continue; } if (d === "]") { i++; break; } } r[1]++; continue; }
      if (c === ":") {
        if (s[i + 1] === ":") { i += 2; ident(); if (s[i] === "(") paren(); r[2]++; continue; }
        i++; const nm = ident().toLowerCase();
        if (["before", "after", "first-line", "first-letter"].includes(nm)) { r[2]++; continue; }
        if (s[i] === "(") { const arg = paren();
          if (["is", "not", "has", "matches", "-webkit-any"].includes(nm)) r = add(r, maxOf(arg));
          else if (nm === "where") { }
          else if (/^nth-(last-)?child$/.test(nm)) { r[1]++; const m = arg.split(/\s+of\s+/i); if (m[1]) r = add(r, maxOf(m[1])); }
          else r[1]++;
        } else r[1]++;
        continue;
      }
      if (c === "*") { i++; continue; }
      if (/[a-zA-Z_\- -￿\\]/.test(c)) { ident(); r[2]++; continue; }
      i++;
    }
    return r;
  }
  window.__spec = spec;
  window.__longhands = (decls) => { const d = document.createElement("div").style, out = {}; decls.forEach((t) => { d.cssText = ""; d.cssText = t; const L = []; for (let i = 0; i < d.length; i++) L.push(d[i]); out[t] = L; }); return out; };
})();"""

def scan(src):
  """Devuelve lista de reglas: {n, sel, ctx, bs, be, decls:[{p, imp, s, e, t}], kf}"""
  rules = []; n = len(src); i = 0; ctx = []  # pila de (prelude, fin)
  stack = []  # bloques abiertos: ('at', prelude) | ('kf', prelude) | ('rule', idx)
  def skip_ws_comments(i):
    while i < n:
      if src[i] in ' \t\r\n': i += 1
      elif src.startswith('/*', i): j = src.find('*/', i + 2); i = n if j < 0 else j + 2
      else: break
    return i
  def read_prelude(i):
    j = i; par = 0; q = None
    while j < n:
      c = src[j]
      if q:
        if c == '\\': j += 2; continue
        if c == q: q = None
      elif src.startswith('/*', j): k = src.find('*/', j + 2); j = n if k < 0 else k + 2; continue
      elif c in '"\'': q = c
      elif c == '(': par += 1
      elif c == ')': par -= 1
      elif par == 0 and c in '{;}': return j
      j += 1
    return j
  def body_end(j):  # j = posición después de '{'; devuelve la posición de la '}' que cierra
    k = j; lvl = 1; q = None
    while k < n:
      c = src[k]
      if q:
        if c == '\\': k += 2; continue
        if c == q: q = None
      elif src.startswith('/*', k): e = src.find('*/', k + 2); k = n if e < 0 else e + 2; continue
      elif c in '"\'': q = c
      elif c == '{': lvl += 1
      elif c == '}':
        lvl -= 1
        if not lvl: return k
      k += 1
    return k
  def decls(bs, be):
    out = []; k = bs; start = bs; q = None; par = 0
    def push(s, e):
      seg = src[s:e]
      # quitar comentarios de adentro para leer la propiedad
      clean = re.sub(r'/\*.*?\*/', '', seg, flags=re.S).strip()
      if not clean or ':' not in clean: return
      p = clean.split(':', 1)[0].strip()
      v = clean.split(':', 1)[1].strip()
      imp = bool(re.search(r'!\s*important\s*$', v, re.I))
      out.append({'p': p.lower() if not p.startswith('--') else p, 'imp': imp, 's': s, 'e': e, 't': clean})
    while k < be:
      c = src[k]
      if q:
        if c == '\\': k += 2; continue
        if c == q: q = None
      elif src.startswith('/*', k): e = src.find('*/', k + 2); k = be if e < 0 else e + 2; continue
      elif c in '"\'': q = c
      elif c == '(': par += 1
      elif c == ')': par -= 1
      elif c == ';' and par == 0: push(start, k + 1); start = k + 1
      k += 1
    push(start, be)
    return out
  def walk(i, end, ctx, inkf):
    while True:
      i = skip_ws_comments(i)
      if i >= end: return i
      if src[i] == '}': return i + 1
      j = read_prelude(i)
      pre = src[i:j].strip()
      if j >= n: return j
      if src[j] == ';': i = j + 1; continue
      if src[j] == '}': return j + 1
      # bloque
      if pre.startswith('@'):
        low = pre.lower()
        if re.match(r'@(media|supports|container|layer|document)\b', low):
          i = walk(j + 1, end, ctx + [pre], inkf)
        else:  # @keyframes, @font-face, @page: no se tocan
          i = body_end(j + 1) + 1
        continue
      be = body_end(j + 1)
      if not inkf:
        rules.append({'n': len(rules), 'sel': re.sub(r'/\*.*?\*/', '', pre, flags=re.S).strip(), 'ctx': ctx, 'ps': i, 'bs': j + 1, 'be': be, 'decls': decls(j + 1, be)})
      i = be + 1
  walk(0, n, [], False)
  return rules

src = open(SRC, encoding='utf-8').read(); R = scan(src)

def split_top(s, ch=','):
  out = []; d = 0; q = None; st = 0; i = 0
  while i < len(s):
    c = s[i]
    if q:
      if c == '\\': i += 2; continue
      if c == q: q = None
    elif c in '"\'': q = c
    elif c in '([': d += 1
    elif c in ')]': d -= 1
    elif c == ch and d == 0: out.append(s[st:i]); st = i + 1
    i += 1
  out.append(s[st:]); return [x.strip() for x in out if x.strip()]

# ---------- selectores ----------
def norm_args(a):
  a = re.sub(r'\s+', ' ', a.strip()); a = re.sub(r'\s*([,>+~])\s*', r'\1', a)
  return a
def norm_attr(t):
  t = re.sub(r'\s+', '', t)
  t = re.sub(r'=(["\'])([\w-]+)\1', r'=\2', t)
  return t
LEGACY_PE = {'before', 'after', 'first-line', 'first-letter'}
class Comp:
  __slots__ = ('type', 'simp', 'pe', 'isl')
  def __init__(s): s.type = None; s.simp = set(); s.pe = None; s.isl = []
def parse_compound(c):
  C = Comp(); i = 0; n = len(c)
  def ident():
    nonlocal i
    st = i
    while i < n and (c[i].isalnum() or c[i] in '-_\\' or ord(c[i]) > 127):
      if c[i] == '\\': i += 1
      i += 1
    return c[st:i]
  def paren():
    nonlocal i
    d = 0; st = i + 1; q = None
    while i < n:
      ch = c[i]
      if q:
        if ch == '\\': i += 2; continue
        if ch == q: q = None
      elif ch in '"\'': q = ch
      elif ch == '(': d += 1
      elif ch == ')':
        d -= 1
        if not d: i += 1; return c[st:i - 1]
      i += 1
    return c[st:]
  while i < n:
    ch = c[i]
    if C.pe is not None:  # todo lo que va después del pseudo-elemento se compara como texto
      C.pe += c[i:]; break
    if ch == '*': i += 1; continue
    if ch == '#': i += 1; C.simp.add('#' + ident()); continue
    if ch == '.': i += 1; C.simp.add('.' + ident()); continue
    if ch == '[':
      st = i; q = None
      while i < n:
        x = c[i]
        if q:
          if x == '\\': i += 2; continue
          if x == q: q = None
        elif x in '"\'': q = x
        elif x == ']': i += 1; break
        i += 1
      C.simp.add(norm_attr(c[st:i])); continue
    if ch == ':':
      if c[i + 1:i + 2] == ':':
        i += 2; nm = ident().lower(); arg = ('(' + norm_args(paren()) + ')') if c[i:i + 1] == '(' else ''
        C.pe = '::' + nm + arg; continue
      i += 1; nm = ident().lower()
      if nm in LEGACY_PE: C.pe = '::' + nm; continue
      if c[i:i + 1] == '(':
        arg = norm_args(paren()); t = ':' + nm + '(' + arg + ')'
        C.simp.add(t)
        if nm in ('is', 'where', 'matches', '-webkit-any'):
          items = split_top(arg)
          comps = []
          for it in items:
            p = parse_complex(it)
            comps.append(p[0][0] if p and len(p[0]) == 1 else None)
          C.isl.append((t, comps))
      else: C.simp.add(':' + nm)
      continue
    if ch.isalpha() or ch in '-_\\' or ord(ch) > 127: C.type = ident().lower(); continue
    raise ValueError('carácter raro en compuesto: %r en %r' % (ch, c))
  return C
def parse_complex(sel):
  comps = []; combs = []; cur = ''; d = 0; q = None; i = 0; n = len(sel); pend = None
  def flush():
    nonlocal cur
    if cur.strip():
      if comps and pend is None: raise ValueError('sin combinador')
      if comps: combs.append(pend)
      comps.append(parse_compound(cur.strip()))
    cur = ''
  while i < n:
    ch = sel[i]
    if q:
      cur += ch
      if ch == '\\': cur += sel[i + 1]; i += 2; continue
      if ch == q: q = None
      i += 1; continue
    if ch in '"\'': q = ch; cur += ch; i += 1; continue
    if ch in '([': d += 1
    elif ch in ')]': d -= 1
    if d == 0 and ch in ' \t\n\r>+~':
      if cur.strip(): flush(); pend = ' '
      if ch in '>+~': pend = ch
      i += 1; continue
    cur += ch; i += 1
  flush()
  return comps, combs

def sub(b, a):
  """¿El compuesto b coincide con todo lo que coincide a? (b ⊇ a en elementos)"""
  if b.type and b.type != a.type: return False
  if b.pe != a.pe: return False
  isl = dict(b.isl)
  for s in b.simp:
    if s in a.simp: continue
    if s in isl and any(x is not None and sub_plain(x, a) for x in isl[s]): continue
    return False
  return True
def sub_plain(x, a):  # opción de :is(...) (sin pseudo-elemento)
  if x.pe: return False
  if x.type and x.type != a.type: return False
  return all(s in a.simp for s in x.simp)
def embeds(b, a):
  bc, bk = b; ac, ak = a
  if not sub(bc[-1], ac[-1]): return False
  def rec(i, j):
    if i == 0: return True
    comb = bk[i - 1]
    if comb in ('>', '+'):
      if j == 0 or ak[j - 1] != comb: return False
      return sub(bc[i - 1], ac[j - 1]) and rec(i - 1, j - 1)
    if comb == '~':
      if j == 0 or ak[j - 1] not in ('+', '~'): return False
      return sub(bc[i - 1], ac[j - 1]) and rec(i - 1, j - 1)
    k = j - 1
    while k >= 0:
      if ak[k] not in (' ', '>'): return False
      if sub(bc[i - 1], ac[k]) and rec(i - 1, k): return True
      k -= 1
    return False
  return rec(len(bc) - 1, len(ac) - 1)

# ---------- @media ----------
def mfeatures(pre):
  """Condiciones de un @media como conjunto: (rangos, textos). None si no se puede razonar (listas con coma, not…)."""
  m = re.match(r'@media\s*(.*)$', pre, re.S | re.I)
  if not m: return None
  q = m.group(1).strip()
  if ',' in q or re.search(r'\b(not|only)\b', q): return None
  rng = {}; txt = set()
  for part in re.split(r'\s+and\s+', q):
    part = re.sub(r'\s+', '', part.strip()).lower()
    mm = re.match(r'^\((min|max)-(width|height):(\d+(?:\.\d+)?)px\)$', part)
    if mm:
      k = (mm.group(1), mm.group(2)); v = float(mm.group(3))
      rng[k] = max(rng.get(k, v), v) if mm.group(1) == 'min' else min(rng.get(k, v), v)
    else: txt.add(part)
  return rng, txt
def ctx_implies(actx, bctx):
  an = [re.sub(r'\s+', ' ', c.strip()).lower() for c in actx]
  arng = {}; atxt = set()
  for c in an:
    f = mfeatures(c)
    if f:
      for k, v in f[0].items():
        arng[k] = max(arng.get(k, v), v) if k[0] == 'min' else min(arng.get(k, v), v)
      atxt |= f[1]
  for c in bctx:
    cn = re.sub(r'\s+', ' ', c.strip()).lower()
    if cn in an: continue
    f = mfeatures(cn)
    if not f: return False
    for k, v in f[0].items():
      if k not in arng: return False
      if k[0] == 'min' and not arng[k] >= v: return False
      if k[0] == 'max' and not arng[k] <= v: return False
    if not f[1] <= atxt: return False
  return True

# ---------- datos de Chrome: propiedades largas, selectores válidos, especificidad ----------
NUEVO = re.compile(r'(\d(dvh|svh|lvh|dvw|svw|lvw|dvi|dvb|svi|lvi)\b)|color-mix|light-dark|oklch|oklab|\blch\(|\blab\(|\bbalance\b|\bpretty\b|field-sizing|interpolate-size|calc-size|subgrid|\bround\(|\bmod\(|\brem\(|\bsin\(|\bcos\(|\btan\(|\bpow\(|\bsqrt\(|\bhypot\(|\bexp\(|\blog\(|\babs\(|\bsign\(|anchor|text-box|view-transition|animation-timeline|transition-behavior|allow-discrete|scrollbar-color|scrollbar-width|\boverlay\b|\bfrom\s+(#|rgb|hsl|var)', re.I)
NUEVOP = re.compile(r'^(mask|mask-[\w-]+|scrollbar-color|scrollbar-width|text-wrap|text-wrap-mode|text-wrap-style|white-space-collapse|print-color-adjust|field-sizing|interpolate-size|view-transition-name|anchor-name|position-anchor|position-area|text-box|text-box-trim|text-box-edge|transition-behavior|overlay|animation-timeline|animation-range|timeline-scope|font-size-adjust|reading-flow)$', re.I)
SELNUEVO = re.compile(r':(user-invalid|user-valid|popover-open|state\(|open\b|modal\b)|@scope|&', re.I)
dtexts = sorted({re.sub(r';\s*$', '', d['t']) for r in R for d in r['decls'] if not d['p'].startswith('--')})
sels = sorted({s for r in R for s in split_top(r['sel'])})
lists = sorted({r['sel'] for r in R})
with sync_playwright() as p:
  b = p.chromium.launch(); pg = b.new_page(); pg.set_content('<html><body></body></html>'); pg.evaluate(AN_JS)
  LH = pg.evaluate("(ts)=>window.__longhands(ts)", dtexts)
  SP = pg.evaluate("(ss)=>{const o={}; ss.forEach(s=>o[s]=window.__spec(s)); return o}", sels)
  OK = pg.evaluate("""(ls)=>{const sh=new CSSStyleSheet(), o={}; ls.forEach(l=>{ try{ sh.insertRule(l+'{}',0); sh.deleteRule(0); o[l]=true }catch(e){ o[l]=false } }); return o}""", lists)
  b.close()
spec = lambda s: tuple(SP[s])
# ---------- modelo ----------
info = []
bad_parse = 0
for r in R:
  ss = split_top(r['sel'])
  try: parsed = [parse_complex(s) for s in ss]
  except Exception as e: parsed = None; bad_parse += 1
  dl = []
  for d in r['decls']:
    t = re.sub(r';\s*$', '', d['t'])
    if d['p'].startswith('--'): lh = [d['p']]
    else: lh = LH.get(t, [])
    dl.append(dict(d=d, lh=lh, imp=bool(re.search(r'!\s*important\s*$', t, re.I)), nuevo=bool(NUEVO.search(t.split(':', 1)[1] if ':' in t else t)) or bool(NUEVOP.match(d['p']))))
  info.append(dict(r=r, ss=ss, parsed=parsed, ok=OK.get(r['sel'], False) and parsed is not None, maxsp=max((spec(s) for s in ss), default=(0, 0, 0)), dl=dl,
                   selnuevo=bool(SELNUEVO.search(r['sel'])), has=(':has(' in r['sel'])))
print('reglas', len(R), '· selectores que no se pudieron leer', bad_parse, '· reglas con selector que Chrome no acepta', sum(1 for x in info if not OK.get(x['r']['sel'], True)))
# qué propiedades largas da cada regla (como asesina): {lh: (hay_normal, hay_important)}
for x in info:
  prov = {}
  for e in x['dl']:
    if not e['lh'] or e['nuevo']: continue
    for l in e['lh']:
      n0, i0 = prov.get(l, (False, False)); prov[l] = (n0 or not e['imp'], i0 or e['imp'])
  x['prov'] = prov
# índice de selectores de B por una «llave» del compuesto sujeto
IDX = defaultdict(list)
for bi, x in enumerate(info):
  if not x['ok'] or x['selnuevo']: continue
  for s, ps in zip(x['ss'], x['parsed']):
    subj = ps[0][-1]; keys = sorted(k for k in subj.simp if k[0] in '#.[') or ([subj.type] if subj.type else ['*'])
    IDX[keys[0]].append((bi, s, ps))
dead = {}  # rule n -> set(indices de declaraciones)
prune = {}  # rule n -> índices de selectores que sobran
nkill = 0
for ai, x in enumerate(info):
  if not x['ok'] or not x['dl']: continue
  r = x['r']
  # para cada selector a: reglas B que lo cubren, con si le ganan a igual importancia
  cover = []
  for s, ps in zip(x['ss'], x['parsed']):
    subj = ps[0][-1]
    cand = set()
    for k in list(subj.simp) + ([subj.type] if subj.type else []) + ['*']:
      for item in IDX.get(k, ()): cand.add(item[0:2])
    cv = {}
    for bi, bs in cand:
      if bi == ai: continue
      y = info[bi]
      if y['has'] and not x['has']: continue
      if not ctx_implies(r['ctx'], y['r']['ctx']): continue
      bps = y['parsed'][y['ss'].index(bs)]
      if not embeds(bps, ps): continue
      sb = spec(bs); win = sb > x['maxsp'] or (sb == x['maxsp'] and y['r']['ps'] > r['ps'])
      cv[bi] = cv.get(bi, False) or win
    cover.append(cv)
  def killed(e, l, covs):
    for cv in covs:
      ok = False
      for bi, win in cv.items():
        pr = info[bi]['prov'].get(l)
        if not pr: continue
        hn, hi = pr
        if e['imp']:
          if hi and win: ok = True; break
        else:
          if hi or (hn and win): ok = True; break
      if not ok: return False
    return True
  for di, e in enumerate(x['dl']):
    if not e['lh']: continue
    if all(killed(e, l, cover) for l in e['lh']):
      dead.setdefault(r['n'], set()).add(di); nkill += 1
  # selectores de la lista con los que ninguna declaración de la regla gana nunca: se quitan de la lista
  if len(cover) > 1 and all(e['lh'] for e in x['dl']) and len(dead.get(r['n'], ())) < len(x['dl']):
    ps_dead = [si for si, cv in enumerate(cover) if all(all(killed(e, l, [cv]) for l in e['lh']) for e in x['dl'])]
    if ps_dead: prune[r['n']] = ps_dead
tot = sum(len(x['dl']) for x in info)
print('declaraciones muertas (demostrado)', nkill, 'de', tot, '· selectores sobrantes', sum(len(v) for v in prune.values()), 'en', len(prune), 'reglas')
# escribir
cut = []; nr = 0
for n, ds in dead.items():
  r = info[n]['r']; rest = [d for i, d in enumerate(r['decls']) if i not in ds]
  if not rest: cut.append((r['ps'], r['be'] + 1)); nr += 1; continue
  for di in ds:
    d = r['decls'][di]; s = d['s']
    while True:
      m = re.match(r'\s+', src[s:d['e']])
      if m: s += m.end(); continue
      if src.startswith('/*', s): s = src.find('*/', s + 2) + 2; continue
      break
    cut.append((s, d['e']))
rep = []
for n, sis in prune.items():
  r = info[n]['r']
  if any(c[0] <= r['ps'] < c[1] for c in cut): continue
  keep = [x for i, x in enumerate(info[n]['ss']) if i not in sis]
  rep.append((r['ps'], r['bs'] - 1, ','.join(keep)))
allc = sorted([(a, b, '') for a, b in cut] + rep)
out = []; last = 0
for s, e, t in allc:
  if s < last: continue
  out.append(src[last:s]); out.append(t); last = e
out.append(src[last:]); new = ''.join(out)
open(OUTF, 'w', encoding='utf-8').write(new)
print(f'reglas enteras quitadas {nr} · selectores sobrantes quitados {sum(len(v) for v in prune.values())} · {len(src)/1024:.0f} KB -> {len(new)/1024:.0f} KB · guardado en {OUTF}')
