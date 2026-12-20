/* «Цифровой маршрут урока» — модуль «Логические схемы» (9 класс, ЦО 9.3.2.2). Стиль «Логика».
   CMU.lg.parse(expr)        — разбор выражения: A, B, C; ¬ ! НЕ; ∧ & * И; ∨ | + ИЛИ; ⊕ ^ XOR; скобки; 0/1.
                               Порядок действий: скобки → ¬ → ∧ → ∨ и ⊕ (как на уроках 9 класса).
   CMU.lg.equiv(e1, e2)      — равносильны ли выражения (сравнение по всем наборам).
   CMU.lg.svg(spec, opt)     — рисунок схемы. spec = {ins:['A','B','C'], gates:[{id, t:'and'|'or'|'xor'|'not', in:['A','g1'], y?}], out:'g2'}
                               opt: {vals:{A:1,...}, blanks:{g1:'?'|тип}, click:true, w}
   Задание type: 'expr'    — записать выражение по схеме (рисунок: sideHtml — под вопросом, pic — крупно в левой колонке); a: эталонное выражение; засчитывается любое равносильное. pts.
   Задание type: 'circuit' — собрать схему: в «пустых» элементах (blank:['g1',...]) выбрать тип щелчком (И → ИЛИ → XOR);
                             1 б. за каждый верный элемент; t.all — балл (pts, по умолчанию 1) только если верны все элементы. */
(function (T, U) {
  'use strict';
  var esc = U.esc;
  var LBL = { and: '&', or: '1', xor: '=1', not: '1' }, NAME = { and: 'И', or: 'ИЛИ', xor: 'XOR', not: 'НЕ' };
  var F = { and: function (a, b) { return a & b; }, or: function (a, b) { return a | b; }, xor: function (a, b) { return a ^ b; }, not: function (a) { return 1 - a; } };

  /* ---------- разбор выражения ---------- */
  function tokens(s) {
    s = ' ' + String(s || '').toUpperCase().replace(/Ё/g, 'Е') + ' ';
    function w(word, sym) { var re = new RegExp('([^A-ZА-Я])' + word + '(?=[^A-ZА-Я])', 'g'); s = s.replace(re, '$1 ' + sym + ' '); s = s.replace(re, '$1 ' + sym + ' '); }
    w('ИЛИ', '∨'); w('OR', '∨'); w('XOR', '⊕'); w('НЕ', '¬'); w('NOT', '¬'); w('И', '∧'); w('AND', '∧');
    s = s
      .replace(/А/g, 'A').replace(/В/g, 'B').replace(/С/g, 'C').replace(/[!¬~]/g, '¬').replace(/[&*·]/g, '∧').replace(/[|+]/g, '∨').replace(/\^/g, '⊕');
    var out = [], i, ch;
    for (i = 0; i < s.length; i++) {
      ch = s[i];
      if (/\s/.test(ch)) continue;
      if ('ABCD01¬∧∨⊕()'.indexOf(ch) >= 0) out.push(ch); else throw new Error('Непонятный символ «' + ch + '»');
    }
    return out;
  }
  function parse(src) {
    var tk = tokens(src), p = 0, vars = {};
    function peek() { return tk[p]; }
    function prim() {
      var t = tk[p++];
      if (t === '¬') { var x = prim(); return function (v) { return 1 - x(v); }; }
      if (t === '(') { var e = orE(); if (tk[p++] !== ')') throw new Error('Не хватает закрывающей скобки'); return e; }
      if (t === '0' || t === '1') { var c = +t; return function () { return c; }; }
      if (/[A-D]/.test(t || '')) { vars[t] = 1; return function (v) { return v[t] | 0; }; }
      throw new Error(t ? 'Лишний знак «' + t + '»' : 'Выражение не закончено');
    }
    function andE() { var l = prim(); while (peek() === '∧') { p++; var r = prim(), a = l; l = (function (a, r) { return function (v) { return a(v) & r(v); }; })(a, r); } return l; }
    function orE() {
      var l = andE();
      while (peek() === '∨' || peek() === '⊕') {
        var op = tk[p++], r = andE(), a = l;
        l = (function (a, r, op) { return op === '∨' ? function (v) { return a(v) | r(v); } : function (v) { return a(v) ^ r(v); }; })(a, r, op);
      }
      return l;
    }
    var f = orE();
    if (p < tk.length) throw new Error('Лишний знак «' + tk[p] + '»');
    return { f: f, vars: Object.keys(vars).sort() };
  }
  function equiv(e1, e2, vs) {
    var a = parse(e1), b = parse(e2), V = vs || a.vars.concat(b.vars).filter(function (x, i, s) { return s.indexOf(x) === i; }).sort();
    for (var m = 0; m < (1 << V.length); m++) {
      var v = {}; V.forEach(function (x, i) { v[x] = (m >> (V.length - 1 - i)) & 1; });
      if (a.f(v) !== b.f(v)) return false;
    }
    return true;
  }
  /* значение схемы при наборе */
  function evalSpec(spec, vals, types) {
    var memo = {};
    function val(id) {
      if (id in memo) return memo[id];
      if (spec.ins.indexOf(id) >= 0) return (memo[id] = vals[id] | 0);
      var g = spec.gates.filter(function (x) { return x.id === id; })[0], t = (types && types[id]) || g.t;
      var a = val(g.in[0]); return (memo[id] = t === 'not' ? F.not(a) : F[t](a, val(g.in[1])));
    }
    return val(spec.out);
  }

  /* ---------- рисунок схемы ---------- */
  function svg(spec, o) {
    o = o || {};
    var gw = 74, gh = 64, colW = 170, x0 = 96, ys = {}, xs = {}, lvl = {}, h = '', vals = o.vals || null, blanks = o.blanks || {};
    spec.ins.forEach(function (n, i) { ys[n] = 46 + i * 78; xs[n] = 34; lvl[n] = 0; });
    function L(id) { if (id in lvl) return lvl[id]; var g = byId(id); return (lvl[id] = 1 + Math.max.apply(null, g.in.map(L))); }
    function byId(id) { return spec.gates.filter(function (x) { return x.id === id; })[0]; }
    spec.gates.forEach(function (g) { L(g.id); });
    var maxL = Math.max.apply(null, spec.gates.map(function (g) { return lvl[g.id]; }));
    /* столбец за столбцом: элемент — на средней высоте своих входов; элементы одного столбца раздвигаются, чтобы не наезжали друг на друга */
    for (var c = 1; c <= maxL; c++) {
      var col = spec.gates.filter(function (g) { return lvl[g.id] === c; });
      col.forEach(function (g) {
        var yy = g.in.map(function (s) { return ys[s]; });
        ys[g.id] = g.y !== undefined ? g.y : yy.reduce(function (a, b) { return a + b; }, 0) / yy.length;
        xs[g.id] = x0 + (c - 1) * colW;
      });
      col.sort(function (a, b) { return ys[a.id] - ys[b.id]; });
      var gap = gh + 22, want = col.map(function (g) { return ys[g.id]; }), got = want.slice();
      for (var j = 1; j < got.length; j++) if (got[j] - got[j - 1] < gap) got[j] = got[j - 1] + gap;
      if (got.length > 1) { var sh = (want.reduce(function (a, b) { return a + b; }, 0) - got.reduce(function (a, b) { return a + b; }, 0)) / got.length;
        var top = Math.min.apply(null, got) + sh; if (top < gh / 2 + 14) sh += gh / 2 + 14 - top;
        col.forEach(function (g, j) { ys[g.id] = got[j] + sh; }); }
    }
    var W = x0 + (maxL - 1) * colW + gw + 110, H = Math.max(46 + (spec.ins.length - 1) * 78 + 46, Math.max.apply(null, spec.gates.map(function (g) { return ys[g.id] + gh / 2 + 16; })));
    function outPt(id) { if (spec.ins.indexOf(id) >= 0) return [xs[id] + 16, ys[id]]; var g = byId(id); return [xs[id] + gw + (g.t === 'not' && !(g.id in blanks) ? 14 : 0), ys[id]]; }
    var vv = vals ? (function () { var m = {}; spec.ins.forEach(function (n) { m[n] = vals[n]; }); spec.gates.forEach(function (g) { m[g.id] = evalSpec({ ins: spec.ins, gates: spec.gates, out: g.id }, vals); }); return m; })() : null;
    /* провода */
    /* у каждого источника в столбце — своя вертикальная «дорожка», чтобы провода разных сигналов не сливались */
    var lane = {};
    for (var c2 = 1; c2 <= maxL; c2++) {
      var src = [];
      spec.gates.forEach(function (g) { if (lvl[g.id] === c2) g.in.forEach(function (s) { if (src.indexOf(s) < 0) src.push(s); }); });
      src.sort(function (a, b) { return ys[a] - ys[b]; });
      var px0 = x0 + (c2 - 1) * colW, lo = Math.max.apply(null, src.map(function (s) { return outPt(s)[0]; })) + 8, st = src.length > 1 ? Math.min(12, (px0 - 16 - lo) / (src.length - 1)) : 0;
      src.forEach(function (s, j) { lane[c2 + ':' + s] = Math.max(outPt(s)[0] + 8, px0 - 16 - (src.length - 1 - j) * st); });
    }
    spec.gates.forEach(function (g) {
      var n = g.in.length;
      g.in.forEach(function (s, k) {
        var py = n === 1 ? ys[g.id] : ys[g.id] + (k === 0 ? -16 : 16), px = xs[g.id], sp = outPt(s), mx = lane[lvl[g.id] + ':' + s];
        var on = vv ? vv[s] : null;
        h += '<path class="lw' + (on === 1 ? ' on' : '') + '" d="M' + sp[0] + ' ' + sp[1] + ' H' + mx + ' V' + py + ' H' + px + '"/>';
      });
    });
    /* входы */
    spec.ins.forEach(function (n) {
      var v = vals ? vals[n] : null;
      h += '<g class="lin' + (v === 1 ? ' on' : '') + '"><circle cx="' + xs[n] + '" cy="' + ys[n] + '" r="16"/><text x="' + xs[n] + '" y="' + ys[n] + '">' + n + '</text>' +
        (v !== null && v !== undefined ? '<text class="lv" x="' + xs[n] + '" y="' + (ys[n] - 27) + '">' + v + '</text>' : '') + '</g>';
    });
    /* элементы */
    spec.gates.forEach(function (g) {
      var x = xs[g.id], y = ys[g.id] - gh / 2, bl = g.id in blanks, t = bl ? blanks[g.id] : g.t, lab = bl && (!t || t === '?') ? '?' : LBL[t];
      h += '<g class="lg' + (bl ? ' blank' + (o.click ? ' ck' : '') : '') + (o.hl && o.hl[g.id] ? ' hl' : '') + (o.dim && o.dim[g.id] ? ' dim' : '') + '" data-g="' + g.id + '"><rect x="' + x + '" y="' + y + '" width="' + gw + '" height="' + gh + '" rx="6"/>' +
        '<text class="lgl" x="' + (x + gw / 2) + '" y="' + (ys[g.id]) + '">' + lab + '</text>' +
        (t === 'not' ? '<circle class="linv" cx="' + (x + gw + 7) + '" cy="' + ys[g.id] + '" r="7"/>' : '') + '</g>';
    });
    /* подписи выходов элементов (выражение и/или сигнал) */
    if (o.labs) Object.keys(o.labs).forEach(function (id) { if (!byId(id)) return; var p = outPt(id); h += '<text class="lgo" x="' + (p[0] + 6) + '" y="' + (p[1] - 15) + '" style="text-anchor:start">' + o.labs[id] + '</text>'; });
    if (vv && o.gv) spec.gates.forEach(function (g) { if (g.id === spec.out) return; var p = outPt(g.id); h += '<text class="lv" x="' + (p[0] + 12) + '" y="' + (p[1] + 14) + '">' + vv[g.id] + '</text>'; });
    /* выход */
    var op = outPt(spec.out), fx = op[0] + 60, yv = vv ? vv[spec.out] : null, fo = o.fout;
    h += '<path class="lw' + (yv === 1 && fo === undefined ? ' on' : '') + '" d="M' + op[0] + ' ' + op[1] + ' H' + (fx - 16) + '"/>' +
      '<g class="lout"><circle cx="' + fx + '" cy="' + op[1] + '" r="16"/><text x="' + fx + '" y="' + op[1] + '">' + (fo !== undefined ? fo : (yv !== null ? yv : 'F')) + '</text></g>';
    return '<svg class="lsch" viewBox="0 0 ' + W + ' ' + H + '" style="width:' + Math.min(o.w || W, W) + 'px;max-width:100%">' + h + '</svg>';
  }
  /* выражение, которое реализует схема (для ответов и подсказок) */
  function exprOf(spec, id, top) {
    id = id || spec.out;
    if (spec.ins.indexOf(id) >= 0) return id;
    var g = spec.gates.filter(function (x) { return x.id === id; })[0];
    if (g.t === 'not') { var s = exprOf(spec, g.in[0]); return '¬' + (s.length > 1 ? '(' + s + ')' : s); }
    var sym = { and: ' ∧ ', or: ' ∨ ', xor: ' ⊕ ' }[g.t];
    var r = g.in.map(function (s) { var e = exprOf(spec, s); var gs = spec.gates.filter(function (x) { return x.id === s; })[0]; return gs && gs.t !== 'not' && !(g.t === 'or' && gs.t === 'and') ? '(' + e + ')' : e; }).join(sym);
    return r;
  }
  CMU.lg = { parse: parse, equiv: equiv, svg: svg, evalSpec: evalSpec, exprOf: exprOf, NAME: NAME, LBL: LBL };

  /* ---------- задание: записать выражение ---------- */
  var KEYS = ['A', 'B', 'C', '¬', '∧', '∨', '⊕', '(', ')'];
  T.expr = {
    wantsSide: function (t, pick) { return !!pick(t.pic); },
    render: function (t, w, ctx) {
      var sh = ctx.pick(t.sideHtml); if (sh) w.insertAdjacentHTML('beforeend', '<div class="qvis">' + sh + '</div>');
      var pc = ctx.pick(t.pic); if (pc) { if (ctx.side) { var sp = ctx.side(); sp.classList.add('pyside', 'picside'); sp.insertAdjacentHTML('beforeend', '<div class="picbox">' + pc + '</div>'); } else w.insertAdjacentHTML('beforeend', '<div class="picbox">' + pc + '</div>'); }
      var row = ctx.el('div', 'exrow'), i = ctx.el('input', 'inp mono exinp'); i.placeholder = t.ph || 'например: ¬A ∧ B'; i.autocomplete = 'off';
      var kb = ctx.el('div', 'exkb');
      KEYS.filter(function (k) { return (!/[A-C]/.test(k) || (t.vars || ['A', 'B', 'C']).indexOf(k) >= 0) && !(t.ban && t.ban.indexOf(k) >= 0); }).forEach(function (k) {
        var b = ctx.el('span', 'exk', k); b.onclick = function () { if (i.disabled) return; var s = i.selectionStart == null ? i.value.length : i.selectionStart, e = i.selectionEnd == null ? s : i.selectionEnd;
          var ins = /[∧∨⊕]/.test(k) ? ' ' + k + ' ' : k; i.value = i.value.slice(0, s) + ins + i.value.slice(e); i.focus(); i.selectionStart = i.selectionEnd = s + ins.length; msg.textContent = ''; };
        kb.appendChild(b);
      });
      var clr = ctx.el('span', 'exk exc', '⌫'); clr.title = 'Стереть последний знак'; clr.onclick = function () { if (i.disabled) return; i.value = i.value.replace(/\s*\S\s*$/, ''); i.focus(); }; kb.appendChild(clr);
      var msg = ctx.el('div', 'exmsg', '');
      i.oninput = function () { msg.textContent = ''; };
      row.appendChild(i); w.appendChild(row); w.appendChild(kb); w.appendChild(msg);
      return { inp: i, msg: msg, empty: function () { return !i.value.trim(); }, lock: function () { i.disabled = true; kb.classList.add('off'); } };
    },
    grade: function (t, inst, ctx) {
      var a = inst.inp.value.trim(), ref = ctx.pick(t.a), ok = false, err = '';
      try { ok = !!a && equiv(a, ref, t.vars); } catch (e) { err = e.message; }
      if (err) inst.msg.textContent = 'Выражение записано с ошибкой: ' + err + '.';
      if (ok && t.ban && /⊕|\^|xor|исключ/i.test(a)) { ok = false; inst.msg.textContent = 'В этом задании можно использовать только ¬, ∧, ∨.'; }
      return { pts: ok ? (t.pts || 1) : 0, answer: a, item: { q: ctx.pick(t.q), o: ok ? [esc(a || '—')] : [esc(a || '—'), 'верно, например: ' + esc(ref)], s: a ? 0 : null, k: ok ? 0 : 1 } };
    },
    solve: function (t, inst, ctx) { inst.inp.value = ctx.pick(t.a); }
  };

  /* ---------- задание: собрать схему ---------- */
  var CYCLE = ['and', 'or', 'xor'];
  T.circuit = {
    render: function (t, w, ctx) {
      var spec = ctx.pick(t.spec), bl = ctx.pick(t.blank), st = {}, box = ctx.el('div', 'qvis lbox');
      bl.forEach(function (id) { st[id] = '?'; });
      function draw() {
        box.innerHTML = svg(spec, { blanks: st, click: !inst.locked, vals: ctx.pick(t.vals), fout: ctx.pick(t.vals) ? '?' : undefined, w: t.w || 560 });
        box.querySelectorAll('.lg.blank').forEach(function (g) {
          g.onclick = function () { if (inst.locked) return; var id = g.dataset.g, c = st[id]; st[id] = CYCLE[(CYCLE.indexOf(c) + 1) % CYCLE.length]; draw(); };
        });
      }
      var inst = { st: st, box: box, empty: function () { return bl.some(function (id) { return st[id] === '?'; }); }, lock: function () { inst.locked = true; draw(); } };
      w.appendChild(box);
      w.appendChild(ctx.el('div', 'lhint', 'Щёлкайте по элементу со знаком «?»: & (И) → 1 (ИЛИ) → =1 (XOR) → снова & …'));
      inst.draw = draw; draw();
      return inst;
    },
    grade: function (t, inst, ctx) {
      var spec = ctx.pick(t.spec), bl = ctx.pick(t.blank), got = 0;
      bl.forEach(function (id) { var g = spec.gates.filter(function (x) { return x.id === id; })[0]; var ok = inst.st[id] === g.t; if (ok) got++;
        var el = inst.box.querySelector('.lg[data-g="' + id + '"]'); if (el) el.classList.add(ok ? 'right' : 'wrong'); });
      var per = (t.pts || bl.length) / bl.length, ans = bl.map(function (id) { return NAME[inst.st[id]] || '—'; }).join(', ');
      var right = bl.map(function (id) { return NAME[spec.gates.filter(function (x) { return x.id === id; })[0].t]; }).join(', ');
      return { pts: t.all ? (got === bl.length ? (t.pts || 1) : 0) : Math.round(got * per * 100) / 100, answer: ans, item: { q: ctx.pick(t.q), o: got === bl.length ? [esc(ans)] : [esc(ans), 'верно: ' + esc(right)], s: 0, k: got === bl.length ? 0 : 1 } };
    },
    solve: function (t, inst, ctx) { var spec = ctx.pick(t.spec); ctx.pick(t.blank).forEach(function (id) { inst.st[id] = spec.gates.filter(function (x) { return x.id === id; })[0].t; }); inst.draw(); }
  };
})(CMU.types, CMU.util);
