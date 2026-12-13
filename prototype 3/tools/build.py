"""Rebuild app/v1.js, v2.js and v3.js from the prototype source files.

Usage: python3 tools/build.py path/to/folder-with-V1.dc.html-V2.dc.html-AI.dc.html
"""
import json, sys, pathlib
src = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'src')
out = pathlib.Path(__file__).resolve().parent.parent / 'app'
rep = {'TESTMODUS: WAT TYPT DE GEBRUIKER?': 'DEMO: KIES EEN VOORBEELDZIN',
       'TESTMODUS: WAT LEEST DE GEBRUIKER VOOR?': 'DEMO: KIES WAT JE ZEGT'}
for name, f in [('v1', 'V1'), ('v2', 'V2'), ('v3', 'AI')]:
    s = (src / f'{f}.dc.html').read_text(encoding='utf-8')
    for a, b in rep.items():
        s = s.replace(a, b)
    if f == 'AI':  # show the sample sentence word by word, as if spoken
        old = "pick: function () { set({ card: i, heard: c.text }); }"
        s = s.replace(old, "pick: function () { var w = c.text.split(' '), k = 0; set({ card: i, heard: '' }); (function tick() { if (self.state.st !== 'listen' || self.state.card !== i) return; k++; self.setState({ heard: w.slice(0, k).join(' ') }); if (k < w.length) setTimeout(tick, 170); })(); }")
    if f in ('V1', 'V2'):  # typing variant: show sample sentences and type them out letter by letter
        s = s.replace("cardsOff: false,", "cardsOff: V === 2,")
        old = "pick: function () { self.setState({ mic: false, cards: false }); if (s.set.fill) applyText(c); else set({ note: c }); }"
        s = s.replace(old, "pick: function () { var k = 0, run = (self.__typeRun = (self.__typeRun || 0) + 1); self.setState({ mic: false, cards: false }); (function tick() { if (self.__typeRun !== run) return; k = Math.min(c.length, k + 2); self.renderVals().setNote({ target: { value: c.slice(0, k) } }); if (k < c.length) setTimeout(tick, 35); })(); }")
    (out / f'{name}.js').write_text('window.__src=' + json.dumps(s) + ';\n', encoding='utf-8')
    print('wrote', out / f'{name}.js')
