/* «Цифровой маршрут урока» — базовые типы заданий.
   Каждый тип: render(task, wrap, ctx) → экземпляр {empty(), lock(), ...}; grade(task, inst, ctx) → {pts, answer, item|code|crit}. */
(function (T, U) {
  'use strict';
  var esc = U.esc;

  /* код к вопросу: массив строк — окно IDLE слева (или под вопросом); строка — как раньше */
  function codeBlock(t, w, ctx) {
    /* наглядная таблица к вопросу — прямо под вопросом, варианты ответов ниже */
    var sh = ctx.pick(t.sideHtml); if (sh) w.insertAdjacentHTML('beforeend', '<div class="qvis">' + sh + '</div>');
    /* рисунок к вопросу (3D-модели и т. п.) — крупно в левой колонке */
    var pc = ctx.pick(t.pic); if (pc) { if (ctx.side) { var sp = ctx.side(); sp.classList.add('pyside', 'picside'); sp.insertAdjacentHTML('beforeend', '<div class="picbox">' + pc + '</div>'); } else w.insertAdjacentHTML('beforeend', '<div class="picbox">' + pc + '</div>'); return; }
    /* граф к вопросу (теория, ручной обход) — крупно на всю высоту левой колонки */
    /* лист Excel к вопросу (8 класс, СОР) — крупно в левой колонке */
    var xv = ctx.pick(t.xlv);
    if (xv && CMU.xl) { var xd = ctx.el('div', 'xlvbox', CMU.xl.mini(xv)); if (ctx.side) { var sx = ctx.side(); sx.classList.add('xlvside'); sx.appendChild(xd); } else w.appendChild(xd); }
    var g = ctx.pick(t.graph);
    if (g && !t.code) { var gd = ctx.el('div', 'pygraph', CMU.graph(g, [], ctx.pick(t.cap))); if (ctx.side) { var sd = ctx.side(); sd.classList.add('pyside'); sd.appendChild(gd); } else w.appendChild(gd); return; }
    /* несколько программ для сравнения: под вопросом окна рядом (слева, справа) с подписями, варианты ответов — ниже */
    var cs = ctx.pick(t.codes);
    if (Array.isArray(cs) && CMU.py) { var row = ctx.el('div', 'codes2'); w.appendChild(row);
      cs.forEach(function (x) { var col = ctx.el('div', 'codecol'); col.appendChild(ctx.el('div', 'codelbl', esc(x.label))); var cv = CMU.py.view(x.lines, x.file || 'main.py'); cv.classList.add('codewin'); col.appendChild(cv); row.appendChild(col); }); return; }
    var c = ctx.pick(t.code); if (!c) return;
    if (Array.isArray(c) && CMU.py) { var v = CMU.py.view(c, ctx.pick(t.file) || 'main.py'); if (ctx.side) ctx.side().appendChild(v); else w.appendChild(v); return; }
    w.insertBefore(ctx.el('pre', 'mono', esc(c)), w.firstChild.nextSibling);
  }
  function wantsSide(t, pick) { return Array.isArray(pick(t.code)) || !!pick(t.graph) || !!pick(t.xlv) || !!pick(t.pic); }
  function codeText(c) { return Array.isArray(c) ? c.join('\n') : c; }
  /* ---- выбор ответа / найди ошибку ---- */
  function choiceRender(t, w, ctx) {
    var o = ctx.pick(t.o), inst = { sel: null };
    codeBlock(t, w, ctx);
    var box = ctx.el('div', 'opts' + (o.some(function (x) { return String(x).replace(/<[^>]+>/g, '').length > 44; }) ? ' long' : '')), n = o.length, rot = t.noShuffle ? 0 : (t._rot || 0) % n;
    o.forEach(function (x0, jj) {
      var j = (jj + rot) % n, x = o[j];
      var b = ctx.el('span', 'opt' + (ctx.pick(t.mono) ? ' mono' : ''), (t.noOptNum ? '' : '<span class="onum">' + (jj + 1) + '</span>') + x); b.dataset.j = j;
      b.onclick = function () { if (inst.locked) return; inst.sel = j; box.querySelectorAll('.opt').forEach(function (n) { n.classList.toggle('sel', +n.dataset.j === j); }); };
      box.appendChild(b);
    });
    w.appendChild(box);
    inst.empty = function () { return inst.sel === null; };
    inst.lock = function () { inst.locked = true; };
    inst.box = box;
    return inst;
  }
  function choiceGrade(t, inst, ctx) {
    var o = ctx.pick(t.o), k = ctx.pick(t.k), ok = inst.sel === k;
    var sl = inst.box.querySelector('.opt.sel'); if (sl) sl.classList.add(ok ? 'right' : 'wrong');
    if (!ok && ctx.oop() && t.showRightOop) { var rr = inst.box.querySelector('.opt[data-j="' + k + '"]'); if (rr) rr.classList.add('right'); }
    var txt = inst.sel === null ? '' : o[inst.sel].replace(/<[^>]+>/g, '');
    return { pts: ok ? (t.pts || 1) : 0, answer: txt, item: { q: ctx.pick(t.q) + (t.code ? '<pre>' + esc(codeText(ctx.pick(t.code))) + '</pre>' : ''), o: o, s: inst.sel, k: k } };
  }
  T.choice = { render: choiceRender, grade: choiceGrade, wantsSide: wantsSide,
    solve: function (t, inst, ctx) { var k = ctx.pick(t.k), b = inst.box.querySelector('.opt[data-j="' + k + '"]'); if (b) b.click(); } };
  T.finderr = T.choice;

  /* ---- краткий ответ ---- */
  function normAns(v, mode) {
    v = String(v == null ? '' : v).trim().replace(/\s+/g, ' ');
    if (mode === 'num') { v = v.replace(',', '.').replace(/\s/g, ''); var n = parseFloat(v); return isNaN(n) ? v : String(n); }
    if (mode === 'bits') return v.replace(/[^01]/g, '');
    if (mode === 'list') return v.toLowerCase().replace(/ё/g, 'е').split(/[,;\s]+/).filter(String).join(',');
    if (mode === 'exact') return v;
    if (mode === 'py') return v.replace(/\s+/g, '').replace(/["']/g, '').toLowerCase();
    return v.toLowerCase().replace(/ё/g, 'е').replace(/[.]+$/, '');
  }
  T.short = {
    render: function (t, w, ctx) {
      codeBlock(t, w, ctx);
      var i = ctx.el('input', 'inp' + (t.mono ? ' mono' : '')); i.placeholder = t.ph || 'Ответ'; i.style.width = t.wide ? '100%' : '260px'; i.autocomplete = 'off';
      if (t.center) { i.style.display = 'block'; i.style.margin = '14px auto 0'; i.style.textAlign = 'center'; }
      w.appendChild(i);
      return { inp: i, empty: function () { return !i.value.trim(); }, lock: function () { i.disabled = true; } };
    },
    grade: function (t, inst, ctx) {
      var a = inst.inp.value, mode = t.norm || 'text', acc = [].concat(ctx.pick(t.a)), na = normAns(a, mode);
      var ok = acc.some(function (x) { return normAns(x, mode) === na; }) && na !== '';
      if (t.tol != null) { var nv = parseFloat(String(a).replace(/\s/g, '').replace(',', '.')); ok = isFinite(nv) && /^-?\d+([.,]\d+)?$/.test(String(a).replace(/\s/g, '')) && Math.abs(nv - t.val) <= t.tol + 1e-9; }
      var shown = a.trim() || '—';
      return { pts: ok ? (t.pts || 1) : 0, answer: a.trim(), item: { q: ctx.pick(t.q) + (t.code ? '<pre>' + esc(codeText(ctx.pick(t.code))) + '</pre>' : ''), o: ok ? [esc(shown)] : [esc(shown), 'верно: ' + esc(acc[0])], s: a.trim() ? 0 : null, k: ok ? 0 : 1 } };
    }
  };

  T.short.wantsSide = wantsSide;
  /* ---- таблица числовых ответов (работа в настоящем Excel): rows [{code, q, val, tol, pts}] ---- */
  function pnum(v) { v = String(v || '').replace(/\s/g, '').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(v) ? parseFloat(v) : null; }
  T.numtable = {
    render: function (t, w, ctx) {
      var rows = ctx.pick(t.rows), tb = ctx.el('table', 'trt numt', '<thead><tr><th>№</th><th>Что найти</th><th>Ответ</th><th>Баллы</th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr><td><b>' + esc(r.code) + '</b></td><td>' + r.q + '</td><td><input inputmode="decimal" autocomplete="off" placeholder="число"></td><td>' + r.pts + '</td></tr>'; }).join('') + '</tbody>');
      w.appendChild(tb); var ins = Array.prototype.slice.call(tb.querySelectorAll('input'));
      return { ins: ins, empty: function () { return ins.some(function (i) { return !i.value.trim(); }); }, lock: function () { ins.forEach(function (i) { i.readOnly = true; }); } };
    },
    solve: function (t, inst, ctx) { ctx.pick(t.rows).forEach(function (r, i) { inst.ins[i].value = String(r.val).replace('.', ','); }); },
    grade: function (t, inst, ctx) {
      var rows = ctx.pick(t.rows), p = 0, crit = [];
      rows.forEach(function (r, i) { var v = pnum(inst.ins[i].value), ok = v !== null && Math.abs(v - r.val) <= r.tol + 1e-9; if (ok) p += r.pts;
        inst.ins[i].classList.add(ok ? 'right' : 'wrong'); crit.push({ t: r.code + '. ' + r.q.replace(/<[^>]+>/g, '') + ' (ответ ученика: ' + (inst.ins[i].value.trim() || '—') + ')', ok: ok ? r.pts : 0 }); });
      return { pts: p, answer: inst.ins.map(function (i) { return i.value.trim() || '—'; }).join(' | '), code: { title: 'Ответы', code: rows.map(function (r, i) { return r.code + ': ' + (inst.ins[i].value.trim() || '—'); }).join('\n'), got: p + ' б.' }, crit: crit };
    }
  };
  /* ---- итоговые метки (кратчайшие расстояния) по вершинам: всё верно — pts, не меньше half верных — 1 ---- */
  T.dist = {
    wantsSide: function (t, pick) { return !!pick(t.graph); },
    render: function (t, w, ctx) {
      codeBlock(t, w, ctx);
      var V = ctx.pick(t.nodes), tb = ctx.el('div', 'dgrid');
      tb.innerHTML = V.map(function (v) { return '<label><span>' + esc(v) + '</span><input inputmode="numeric" autocomplete="off" placeholder="км"></label>'; }).join('');
      w.appendChild(tb); var ins = Array.prototype.slice.call(tb.querySelectorAll('input'));
      return { ins: ins, empty: function () { return ins.some(function (i) { return !i.value.trim(); }); }, lock: function () { ins.forEach(function (i) { i.readOnly = true; }); } };
    },
    solve: function (t, inst, ctx) { var V = ctx.pick(t.nodes), D = ctx.pick(t.a); V.forEach(function (v, i) { inst.ins[i].value = D[v]; }); },
    grade: function (t, inst, ctx) {
      var V = ctx.pick(t.nodes), D = ctx.pick(t.a), n = 0, crit = [];
      V.forEach(function (v, i) { var x = pnum(inst.ins[i].value), ok = x !== null && x === D[v]; if (ok) n++;
        inst.ins[i].classList.add(ok ? 'right' : 'wrong'); crit.push({ t: v + ': ' + (inst.ins[i].value.trim() || '—') + (ok ? '' : ' (верно ' + D[v] + ')'), ok: ok ? 1 : 0 }); });
      var p = n === V.length ? (t.pts || 2) : (t.half && n >= t.half ? 1 : 0);
      var got = V.map(function (v, i) { return v + ' ' + (inst.ins[i].value.trim() || '—'); }).join(', ');
      return { pts: p, answer: got, crit: crit, item: { q: ctx.pick(t.q), o: n === V.length ? [esc(got)] : [esc(got), 'верно: ' + esc(V.map(function (v) { return v + ' ' + D[v]; }).join(', '))], s: 0, k: n === V.length ? 0 : 1 } };
    }
  };
  /* ---- опрос (рефлексия): без баллов, ответ записывается ---- */
  T.survey = {
    free: true,
    render: function (t, w, ctx) {
      var o = ctx.el('div', 'opts'), inst = { sel: null };
      ctx.pick(t.o).forEach(function (x, j) { var b = ctx.el('span', 'opt', esc(x)); b.onclick = function () { if (inst.locked) return; inst.sel = j; o.querySelectorAll('.opt').forEach(function (y) { y.classList.toggle('sel', y === b); }); }; o.appendChild(b); });
      w.appendChild(o); inst.box = o;
      inst.empty = function () { return inst.sel === null; }; inst.lock = function () { inst.locked = true; };
      return inst;
    },
    solve: function (t, inst) { inst.box.querySelector('.opt').click(); },
    grade: function (t, inst, ctx) { var a = inst.sel === null ? '' : ctx.pick(t.o)[inst.sel]; return { pts: 0, answer: 'рефлексия: ' + (a || '—') }; }
  };
  T.short.solve = function (t, inst, ctx) { inst.inp.value = [].concat(ctx.pick(t.a))[0]; };
  /* ---- порядок шагов ---- */
  T.order = {
    render: function (t, w, ctx) {
      var items = ctx.pick(t.items), n = items.length, order = (t.shuffle || items.map(function (_, i) { return n - 1 - i; })).slice();
      var box = ctx.el('div', 'ord'), inst = { order: order, touched: false };
      function draw() {
        box.innerHTML = '';
        inst.order.forEach(function (ix, pos) {
          var r = ctx.el('div', 'it', '<b>' + (pos + 1) + '</b><span style="flex:1">' + items[ix] + '</span>');
          if (!inst.locked) {
            var up = ctx.el('button', '', '↑'), dn = ctx.el('button', '', '↓'); up.type = dn.type = 'button';
            up.onclick = function () { if (pos > 0) { var a = inst.order; a.splice(pos - 1, 0, a.splice(pos, 1)[0]); inst.touched = true; draw(); } };
            dn.onclick = function () { if (pos < n - 1) { var a = inst.order; a.splice(pos + 1, 0, a.splice(pos, 1)[0]); inst.touched = true; draw(); } };
            r.appendChild(up); r.appendChild(dn);
          }
          box.appendChild(r);
        });
      }
      draw(); w.appendChild(box); inst.draw = draw;
      inst.empty = function () { return !inst.touched; };
      inst.lock = function () { inst.locked = true; draw(); };
      return inst;
    },
    solve: function (t, inst, ctx) { inst.order = ctx.pick(t.items).map(function (_, i) { return i; }); inst.touched = true; inst.draw(); },
    grade: function (t, inst, ctx) {
      var items = ctx.pick(t.items), right = inst.order.every(function (ix, pos) { return ix === pos; });
      var txt = inst.order.map(function (ix) { return items[ix].replace(/<[^>]+>/g, ''); }).join(' → ');
      return { pts: right ? (t.pts || 1) : 0, answer: txt, item: { q: ctx.pick(t.q), o: right ? [esc(txt)] : [esc(txt), 'верно: ' + esc(items.map(function (x) { return x.replace(/<[^>]+>/g, ''); }).join(' → '))], s: 0, k: right ? 0 : 1 } };
    }
  };

  /* ---- сборка последовательности (обход графа и т. п.) ---- */
  T.chips = {
    render: function (t, w, ctx) {
      var pool = ctx.pick(t.pool), inst = { seq: [] }, G = ctx.pick(t.graph), gbox = null;
      if (t.svg) w.appendChild(ctx.el('div', '', ctx.pick(t.svg)));
      if (G) { gbox = ctx.side ? ctx.side() : ctx.el('div'); if (!ctx.side) w.appendChild(gbox); }
      var ans = ctx.el('div', 'chipbox'), src = ctx.el('div', 'chips'), ctl = ctx.el('div', 'chips');
      function draw() {
        if (gbox) gbox.innerHTML = CMU.graph(G, inst.seq, t.cap);
        ans.innerHTML = inst.seq.length ? inst.seq.map(function (x) { return '<span class="opt sel">' + esc(x) + '</span>'; }).join('') : '<span class="stmsg">нажимайте по порядку</span>';
        src.innerHTML = '';
        pool.forEach(function (x) {
          var used = !t.repeat && inst.seq.indexOf(x) >= 0;
          var b = ctx.el('span', 'opt', esc(x)); if (used) b.style.opacity = .35;
          b.onclick = function () { if (inst.locked || used) return; inst.seq.push(x); draw(); };
          src.appendChild(b);
        });
      }
      var u = ctx.el('button', 'pill gh', '↶ Отменить'), c = ctx.el('button', 'pill gh', 'Очистить'); u.type = c.type = 'button';
      u.onclick = function () { if (!inst.locked) { inst.seq.pop(); draw(); } }; c.onclick = function () { if (!inst.locked) { inst.seq = []; draw(); } };
      ctl.appendChild(u); ctl.appendChild(c);
      w.appendChild(src); w.appendChild(ans); w.appendChild(ctl); draw(); inst.draw = draw;
      inst.empty = function () { return !inst.seq.length; };
      inst.lock = function () { inst.locked = true; ctl.remove(); };
      return inst;
    },
    solve: function (t, inst, ctx) { var a = ctx.pick(t.a); if (Array.isArray(a[0])) a = a[0]; inst.seq = a.slice(); inst.draw(); },
    grade: function (t, inst, ctx) {
      var accepts = ctx.pick(t.a); if (!Array.isArray(accepts[0])) accepts = [accepts];
      var got = inst.seq.join(', '), ok = accepts.some(function (a) { return a.join(', ') === got; });
      var half = !ok && t.half && accepts.some(function (a) { return a.slice(0, t.half).join(', ') === inst.seq.slice(0, t.half).join(', '); });
      var p = ok ? (t.pts || 1) : (half ? (t.halfPts || 1) : 0);
      return { pts: p, answer: got, item: { q: ctx.pick(t.q), o: ok ? [esc(got || '—')] : [esc(got || '—'), 'верно: ' + esc(accepts[0].join(', '))], s: got ? 0 : null, k: ok ? 0 : 1 } };
    }
  };

  /* ---- соответствие «термин — определение» (балл, если все пары верны) ---- */
  T.match = {
    wantsSide: function (t, pick) { return !!pick(t.leftHtml) || !!pick(t.xlv); },
    render: function (t, w, ctx) {
      if (ctx.pick(t.xlv)) codeBlock(t, w, ctx);
      /* код к соответствию: вопрос во всю ширину, ниже слева — пары, справа — окно кода */
      var mc = ctx.pick(t.code), mrow = null;
      if (Array.isArray(mc) && CMU.py) { mrow = ctx.el('div', 'mcrow'); w.appendChild(mrow); }
      var lh = ctx.pick(t.leftHtml); if (lh) { if (ctx.side) { var sd = ctx.side(); sd.classList.add('pyside'); sd.insertAdjacentHTML('beforeend', '<div class="leftbox">' + lh + '</div>'); } else w.insertAdjacentHTML('beforeend', lh); }
      var L = ctx.pick(t.left), R = ctx.pick(t.right), inst = { sels: [] }, box = ctx.el('div', '', '');
      box.style.cssText = 'display:grid;grid-template-columns:' + (t.rightW ? 'minmax(0,1fr) ' + t.rightW + 'px' : 'minmax(120px,auto) 1fr') + ';gap:8px 12px;align-items:center';
      L.forEach(function (l, i) {
        box.appendChild(ctx.el('b', '', l));
        var s = ctx.el('select', 'match', '<option value="">— выберите —</option>' + R.map(function (r, j) { return '<option value="' + j + '">' + esc(r) + '</option>'; }).join(''));
        inst.sels.push(s); box.appendChild(s);
      });
      if (mrow) { var ml = ctx.el('div', 'mcl'); ml.appendChild(box); mrow.appendChild(ml); var mv = CMU.py.view(mc, ctx.pick(t.file) || 'main.py'); mv.classList.add('mcv'); mrow.appendChild(mv); }
      else w.appendChild(box);
      inst.empty = function () { return inst.sels.some(function (s) { return s.value === ''; }); };
      inst.lock = function () { inst.sels.forEach(function (s) { s.disabled = true; }); };
      inst.state = function () { return inst.sels.map(function (s) { return s.value; }); };
      inst.restore = function (a) { inst.sels.forEach(function (s, i) { if (a[i] != null) s.value = a[i]; }); };
      return inst;
    },
    solve: function (t, inst, ctx) { var K = ctx.pick(t.k); inst.sels.forEach(function (s, i) { s.value = String(K[i]); }); },
    grade: function (t, inst, ctx) {
      var L = ctx.pick(t.left), R = ctx.pick(t.right), K = ctx.pick(t.k);
      var v = inst.sels.map(function (s) { return s.value === '' ? null : +s.value; }), ok = v.every(function (x, i) { return x === K[i]; });
      var nOk = v.filter(function (x, i) { return x === K[i]; }).length;
      var txt = L.map(function (l, i) { return l + ' — ' + (v[i] === null ? '—' : R[v[i]]); }).join(' / ');
      return { pts: t.perPair ? nOk : ok ? (t.pts || 1) : 0, answer: txt, crit: [{ t: ctx.pick(t.q).replace(/<[^>]+>/g, '') + ': ' + txt, ok: ok ? 1 : 0 }],
        item: { q: ctx.pick(t.q), o: ok ? [esc(txt)] : [esc(txt), 'верно: ' + esc(L.map(function (l, i) { return l + ' — ' + R[K[i]]; }).join(' / '))], s: 0, k: ok ? 0 : 1 } };
    }
  };

  /* ---- несколько верных ответов: можно выбрать ровно столько, сколько верных; 1 балл за каждый верный выбор ---- */
  T.multi = {
    wantsSide: function (t) { return !!t.code || !!t.graph || !!t.xlv || !!t.pic; },
    render: function (t, w, ctx) {
      codeBlock(t, w, ctx);
      var O = ctx.pick(t.o), K = ctx.pick(t.k), n = K.length, ord = O.map(function (x, j) { return j; });
      var rot = t.noShuffle ? 0 : (t._rot || 0) % O.length; ord = ord.map(function (_, jj) { return (jj + rot) % O.length; });
      var inst = { on: [] }, note = ctx.el('div', 'qsub', 'Выберите ' + n + ' ' + (n < 5 ? 'верных ответа' : 'верных ответов') + '.'), box = ctx.el('div', 'opts' + (O.some(function (x) { return String(x).replace(/<[^>]+>/g, '').length > 44; }) ? ' long' : ''));
      var qt0 = w.querySelector('.qt'); if (qt0) qt0.appendChild(note); else w.appendChild(note);
      ord.forEach(function (j, jj) {
        var b = ctx.el('span', 'opt mopt' + (ctx.pick(t.mono) ? ' mono' : ''), (t.noOptNum ? '' : '<span class="onum">' + (jj + 1) + '</span>') + O[j]); b.dataset.j = j;
        b.onclick = function () {
          if (inst.locked) return; var k = inst.on.indexOf(j);
          if (k >= 0) inst.on.splice(k, 1); else { if (inst.on.length >= n) return; inst.on.push(j); }
          draw();
        };
        box.appendChild(b);
      });
      function draw() { box.querySelectorAll('.mopt').forEach(function (b) { b.classList.toggle('sel', inst.on.indexOf(+b.dataset.j) >= 0); }); }
      inst.draw = draw; inst.box2 = box;
      w.appendChild(box);
      inst.empty = function () { return inst.on.length < n; };
      inst.lock = function () { inst.locked = true; };
      return inst;
    },
    solve: function (t, inst, ctx) { inst.on = ctx.pick(t.k).slice(); inst.draw(); },
    grade: function (t, inst, ctx) {
      var O = ctx.pick(t.o), K = ctx.pick(t.k), got = inst.on.filter(function (j) { return K.indexOf(j) >= 0; }).length;
      var txt = inst.on.map(function (j) { return O[j]; }).join(' / ') || '—';
      var all = got === K.length && inst.on.length === K.length; /* t.all — балл только если выбраны все верные */
      return { pts: t.all ? (all ? (t.pts || 1) : 0) : got, answer: txt, crit: [{ t: ctx.pick(t.q).replace(/<[^>]+>/g, '') + ': ' + txt, ok: all ? 1 : 0 }],
        item: { q: ctx.pick(t.q), o: [esc(txt)], s: 0, k: 0 } };
    }
  };

  /* ---- статичные блоки (без баллов): текст, граф, таблица смежности ---- */
  T.info = { static: true, render: function (t, w, ctx) { w.appendChild(ctx.el('div', '', ctx.pick(t.html))); return {}; } };
  T.graph = { static: true, render: function (t, w, ctx) { w.appendChild(ctx.el('div', '', CMU.graph(ctx.pick(t.graph), [], t.cap))); return {}; } };
  T.adj = { static: true, render: function (t, w, ctx) {
    var G = ctx.pick(t.graph), h = '<div class="adjc"><div class="adjh">' + esc(ctx.pick(t.head) || 'Вершина') + ' → куда можно пройти, по порядку</div>';
    Object.keys(G.adj).forEach(function (v) { h += '<div class="adjr"><b>' + esc(v) + '</b><span>' + G.adj[v].map(function (u, i) { return '<i>' + (i + 1) + '</i>' + esc(u); }).join(' ') + '</span></div>'; });
    w.appendChild(ctx.el('div', '', h + '</div>' )); return {}; } };
})(CMU.types, CMU.util);

/* ---- рисунок графа: G = {adj, pos, start}; order — посещённые по порядку ---- */
CMU.graph = function (G, order, cap) {
  order = order || []; var h = '', wl = '', seen = {}, maxX = 0, maxY = 0, esc = CMU.util.esc;
  Object.keys(G.pos).forEach(function (v) { maxX = Math.max(maxX, G.pos[v][0]); maxY = Math.max(maxY, G.pos[v][1]); });
  (G.closed || []).forEach(function (e) { var a = G.pos[e[0]], b = G.pos[e[1]]; h += '<line class="ed cl" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>'; });
  /* G.dir — ориентированный граф: дуга v → u со стрелкой, вес — G.w['v>u'] */
  if (G.dir) h += '<defs><marker id="garr" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:#64748b"/></marker></defs>';
  function cut(a, b, v) { var f = G.fs || 1, hw = (26 + v.length * 11.5 * f) / 2 + 1, hh = 22 * f + 1, dx = b[0] - a[0], dy = b[1] - a[1], t = Math.min(dx ? hw / Math.abs(dx) : 1e9, dy ? hh / Math.abs(dy) : 1e9); return [b[0] - dx * t, b[1] - dy * t]; }
  Object.keys(G.adj).forEach(function (v) { G.adj[v].forEach(function (u) { var k = G.dir ? v + '>' + u : [v, u].sort().join('|'); if (seen[k]) return; seen[k] = 1; var a = G.pos[v], b = G.pos[u];
    if (G.dir) { var e = cut(a, b, u); h += '<line class="ed" marker-end="url(#garr)" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + e[0] + '" y2="' + e[1] + '"/>'; }
    else h += '<line class="ed" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>';
    if (G.w && G.w[k] != null) { var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ws = String(G.w[k]), f2 = G.fs || 1, ww = (14 + ws.length * 10) * f2; wl += '<g class="ew"><rect x="' + (mx - ww / 2) + '" y="' + (my - 13 * f2) + '" width="' + ww + '" height="' + 26 * f2 + '" rx="8"/><text x="' + mx + '" y="' + my + '"' + (f2 !== 1 ? ' style="font-size:' + 15 * f2 + 'px"' : '') + '>' + ws + '</text></g>'; } }); });
  /* G.fresh — новые дороги (пунктир поверх ребра) */
  (G.fresh || []).forEach(function (e) { var a = G.pos[e[0]], b = G.pos[e[1]]; h += '<line class="ed nw" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>'; });
  h += wl;
  Object.keys(G.pos).forEach(function (v) {
    var p = G.pos[v], f = G.fs || 1, w = 26 + v.length * 11.5 * f, hh = 22 * f, n = order.indexOf(v) + 1, c = v === G.start ? 'st' : n ? 'vis' : '';
    h += '<g class="nd ' + c + '"><rect x="' + (p[0] - w / 2) + '" y="' + (p[1] - hh) + '" width="' + w + '" height="' + 2 * hh + '" rx="14"/><text x="' + p[0] + '" y="' + p[1] + '"' + (f !== 1 ? ' style="font-size:' + 17 * f + 'px"' : '') + '>' + esc(v) + '</text>';
    if (G.lab && G.lab[v] != null) h += '<text class="lb" x="' + p[0] + '" y="' + (p[1] + 36) + '">' + esc(String(G.lab[v])) + '</text>';
    if (n) h += '<circle cx="' + (p[0] + w / 2 - 2) + '" cy="' + (p[1] - hh) + '" r="' + 13 * f + '"/><text class="no" x="' + (p[0] + w / 2 - 2) + '" y="' + (p[1] - hh) + '"' + (f !== 1 ? ' style="font-size:' + 14 * f + 'px"' : '') + '>' + n + '</text>';
    h += '</g>';
  });
  return '<svg class="gsvg" viewBox="0 0 ' + (maxX + 110) + ' ' + (maxY + 50) + '">' + h + '</svg>' + (cap ? '<div class="gcap">' + cap + '</div>' : '');
};

/* ---- алгоритмы на графах: ответы для вариантов считаются, а не вписываются вручную ---- */
CMU.algo = {
  /* вес ребра: G.w['A|B'] (имена по алфавиту) */
  w: function (G, a, b) { return G.w[[a, b].sort().join('|')]; },
  /* Дейкстра: порядок фиксации, итоговые метки, история шагов */
  dijkstra: function (G, s) {
    var d = {}, fixed = [], hist = [], V = Object.keys(G.adj);
    V.forEach(function (v) { d[v] = Infinity; }); d[s] = 0;
    while (fixed.length < V.length) {
      var v = null; V.forEach(function (u) { if (fixed.indexOf(u) < 0 && (v === null || d[u] < d[v])) v = u; });
      fixed.push(v); var ch = [];
      G.adj[v].forEach(function (u) { var nd = d[v] + CMU.algo.w(G, v, u); if (fixed.indexOf(u) < 0 && nd < d[u]) { ch.push([u, d[u], nd]); d[u] = nd; } });
      var snap = {}; V.forEach(function (u) { snap[u] = d[u]; }); hist.push({ v: v, d: snap, ch: ch });
    }
    return { order: fixed, dist: d, hist: hist };
  },
  dfs: function (G, s) { var seen = [], f = function (v) { seen.push(v); G.adj[v].forEach(function (u) { if (seen.indexOf(u) < 0) f(u); }); }; f(s); return seen; },
  bfs: function (G, s) { var seen = [s], q = [s]; while (q.length) { var v = q.shift(); G.adj[v].forEach(function (u) { if (seen.indexOf(u) < 0) { seen.push(u); q.push(u); } }); } return seen; },
  /* стек рекурсии DFS в момент первого прихода в target (снизу вверх) */
  stackAt: function (G, s, target) {
    var seen = [], path = [], res = null;
    (function f(v) { if (res) return; seen.push(v); path.push(v); if (v === target) { res = path.slice(); return; } G.adj[v].forEach(function (u) { if (!res && seen.indexOf(u) < 0) f(u); }); path.pop(); })(s);
    return res;
  }
};
