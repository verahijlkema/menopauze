// Minimal standalone renderer for the prototype's .dc.html files.
(function () {
  const SRC = window.__src;
  const doc = new DOMParser().parseFromString(SRC, 'text/html');
  const xdc = doc.querySelector('x-dc');
  const helmet = xdc.querySelector('helmet');
  if (helmet) Array.from(helmet.children).forEach(n => document.head.appendChild(document.importNode(n, true)));
  const scriptEl = doc.querySelector('script[data-dc-script]');
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(o) { Object.assign(this.state, typeof o === 'function' ? o(this.state) : o); scheduleRender(); }
    forceUpdate() { scheduleRender(); }
  }
  const Component = new Function('DCLogic', scriptEl.textContent + '\nreturn Component;')(DCLogic);
  const tpl = Array.from(xdc.childNodes).filter(n => !(n.nodeType === 1 && n.localName === 'helmet'));
  const comp = new Component(window.__props || {});
  window.__comp = comp;
  let vals = null, pending = false;
  function scheduleRender() { if (!pending) { pending = true; Promise.resolve().then(() => { pending = false; render(); }); } }
  window.__render = () => render();
  window.__vals = () => comp.renderVals();

  function lookup(path, scope) {
    path = path.trim();
    if (path === 'true') return true; if (path === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return parseFloat(path);
    const parts = path.split('.');
    for (let i = scope.length - 1; i >= 0; i--) {
      if (scope[i] && Object.prototype.hasOwnProperty.call(scope[i], parts[0])) {
        let v = scope[i][parts[0]];
        for (let k = 1; k < parts.length; k++) v = v == null ? undefined : v[parts[k]];
        return v;
      }
    }
    return undefined;
  }
  const WHOLE = /^\s*\{\{([^}]+)\}\}\s*$/;
  const interp = (s, scope) => s.replace(/\{\{([^}]+)\}\}/g, (m, p) => { const v = lookup(p, scope); return v == null ? '' : String(v); });

  function build(node, scope, out) {
    if (node.nodeType === 3) { out.push(document.createTextNode(interp(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    const name = node.localName;
    if (name === 'sc-if') {
      const m = (node.getAttribute('value') || '').match(WHOLE);
      if (m && lookup(m[1], scope)) Array.from(node.childNodes).forEach(c => build(c, scope, out));
      return;
    }
    if (name === 'sc-for') {
      const m = (node.getAttribute('list') || '').match(WHOLE);
      const list = m ? lookup(m[1], scope) : [];
      const as = node.getAttribute('as') || 'item';
      (list || []).forEach((it, i) => { const s = scope.concat([{ [as]: it, $index: i }]); Array.from(node.childNodes).forEach(c => build(c, s, out)); });
      return;
    }
    if (name === 'dc-import') return;
    const el = node.namespaceURI && node.namespaceURI !== 'http://www.w3.org/1999/xhtml'
      ? document.createElementNS(node.namespaceURI, name) : document.createElement(name);
    let valueToSet;
    Array.from(node.attributes).forEach(a => {
      if (a.name.startsWith('hint-')) return;
      const m = a.value.match(WHOLE);
      if (/^on[a-z]/i.test(a.name) && m) {
        const fn = lookup(m[1], scope);
        if (typeof fn === 'function') {
          let ev = a.name.slice(2).toLowerCase();
          if (ev === 'change' && (name === 'input' || name === 'textarea')) ev = 'input';
          el.addEventListener(ev, e => fn(e));
        }
        return;
      }
      const val = m ? lookup(m[1], scope) : interp(a.value, scope);
      if (a.name === 'value' && (name === 'input' || name === 'textarea')) { valueToSet = val; return; }
      if (val === undefined || val === null || val === false) return;
      el.setAttribute(a.name, String(val));
    });
    Array.from(node.childNodes).forEach(c => { const o = []; build(c, scope, o); o.forEach(x => el.appendChild(x)); });
    if (valueToSet !== undefined) el.value = valueToSet == null ? '' : String(valueToSet);
    out.push(el);
  }
  function pathOf(el, root) {
    const p = [];
    while (el && el !== root) { const par = el.parentNode; if (!par) return null; p.unshift(Array.prototype.indexOf.call(par.childNodes, el)); el = par; }
    return el === root ? p : null;
  }
  function atPath(root, p) { let el = root; for (const i of p) { if (!el || !el.childNodes[i]) return null; el = el.childNodes[i]; } return el; }
  function render() {
    vals = comp.renderVals();
    const out = [];
    tpl.forEach(n => build(n, [vals], out));
    const host = document.getElementById('host');
    // remember focus, caret and scroll positions so a re-render does not disturb typing or scrolling
    const act = document.activeElement, fp = act && host.contains(act) ? pathOf(act, host) : null;
    let sel = null; try { if (fp && act.selectionStart != null) sel = [act.selectionStart, act.selectionEnd]; } catch (e) {}
    const scrolls = [];
    host.querySelectorAll('*').forEach(el => { if (el.scrollTop || el.scrollLeft) scrolls.push([pathOf(el, host), el.scrollTop, el.scrollLeft]); });
    host.innerHTML = '';
    out.forEach(n => host.appendChild(n));
    scrolls.forEach(([p, t, l]) => { const el = p && atPath(host, p); if (el) { el.scrollTop = t; el.scrollLeft = l; } });
    if (fp) { const el = atPath(host, fp); if (el && el.focus) { el.focus({ preventScroll: true }); if (sel) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) {} } }
  }
  render();
})();
