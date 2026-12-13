#!/usr/bin/env python3
"""NTOOL : fabrique index.html (PWA GitHub Pages) à partir de src/web.html.

Usage : python3 tools/build.py            -> date de build + index.html + version du cache sw.js
        python3 tools/build.py --no-stamp -> sans changer la date de build
"""
import os, re, sys, datetime
try:
    from zoneinfo import ZoneInfo
    now = datetime.datetime.now(ZoneInfo('Europe/Paris'))
except Exception:
    now = datetime.datetime.now()

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)

def rd(f): return open(P(f), encoding='utf-8').read()
def wr(f, s): open(P(f), 'w', encoding='utf-8').write(s)

if '--no-stamp' not in sys.argv:
    stamp = now.strftime('%d/%m/%Y à %Hh%M')
    for f in ['src/web.html', 'src/maquette.dc.html']:
        s = rd(f); n = re.subn(r"^var NTOOL_BUILD = '[^']*';", "var NTOOL_BUILD = '%s';" % stamp, s, flags=re.M)
        assert n[1] == 1, f + ' : NTOOL_BUILD introuvable'
        wr(f, n[0])
    print('Build :', stamp)

web = rd('src/web.html').split('\n')
assert web[0].endswith('<body>') and web[-1].strip() == '</body></html>', 'src/web.html : en-tête ou fin inattendus'
tail = """<script>
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () {}); });
}
</script>
</body>
</html>
"""
wr('index.html', rd('tools/pwa_head.html') + '\n'.join(web[1:-1]) + '\n' + tail)

sw = rd('sw.js')
sw = re.sub(r"var CACHE = 'ntool-[0-9-]*';", "var CACHE = 'ntool-%s';" % now.strftime('%Y%m%d-%H%M%S'), sw, count=1)
wr('sw.js', sw)
print('index.html et sw.js à jour')
