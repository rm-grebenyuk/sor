/* «Цифровой маршрут урока» — модуль «Таблица истинности» (9 класс). Стиль «Логика».
   Клетка: щелчок 0 → 1 → 0, клавиши 0 / 1 (курсор вниз), Delete — очистить, правая кнопка — очистить.
   Задание type: 'ttable'
     vars: ['A','B'] | ['A','B','C'];  cols: [{h: 'A ∨ B', f: function (v) { return ... }}] — последний столбец итоговый
     score: 'fin'  — 1 б. за верный итоговый столбец (и все наборы)      (урок 2)
            'cols' — по 1 б. за каждый верный столбец действий            (урок 3)
     ask:    {q, o:[...], k} — вопрос по своей таблице (+1 б.)
     askNum: {q, a: число}   — числовой ответ по таблице (+1 б.)
     «С опорами» или fixSets: true: наборы заполнены заранее и видна опора-таблица операций. */
(function (T, U) {
  'use strict';
  var esc = U.esc;
  var css = [
    '.ttw{display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap}',
    '.tt{border-collapse:separate;border-spacing:0;font:700 18px Consolas,"Cascadia Mono",monospace;background:#fff;border:1px solid var(--line);border-radius:14px;overflow:hidden;box-shadow:0 2px 10px rgba(30,27,75,.06)}',
    '.tt th{background:var(--pri2);color:#3730a3;font:700 15px "Segoe UI Variable Text","Segoe UI",sans-serif;padding:7px 12px;border-bottom:1px solid var(--line);white-space:nowrap}',
    '.tt th.fin{background:#fff4dd;color:#8a5a00}',
    '.tt td{text-align:center;padding:0;border-bottom:1px solid #eef0f6;height:31px;min-width:46px}',
    '.tt tr:last-child td{border-bottom:0}',
    '.tt td.n{color:var(--muted);font:600 13px "Segoe UI",sans-serif;width:34px;min-width:34px;background:#fafbfe}',
    '.tt td.gap,.tt th.gap{width:10px;min-width:10px;background:#f6f7fb;border-bottom:0}',
    '.tt td.in{cursor:pointer;outline:none}.tt td.in:hover{background:#f3f4ff}.tt td.in:focus{box-shadow:inset 0 0 0 2px var(--pri);border-radius:6px}',
    '.tt td.fix{background:#f6f7fb;color:#555}',
    '.tt .bit{display:inline-block;min-width:22px}.tt .b1{color:#4338ca}.tt .b0{color:#64748b}.tt .be::after{content:"·";color:#cbd0e0}',
    '.tt td.fincol{background:#fffaf0}',
    '.tt td.good{background:#e9f9ef}.tt td.bad{background:#fdeeee;box-shadow:inset 0 0 0 2px #f3b0b0}',
    '.tt.locked td.in{cursor:default}',
    '.ttexpr{font:700 24px Consolas,monospace;color:#1e1b4b;background:#fff;border:1px solid var(--line);border-radius:12px;padding:6px 14px;display:inline-block;margin:0 0 12px}',
    '.tthelp{background:var(--acc2);border-radius:14px;padding:10px 14px;font-size:14px;max-width:340px}',
    '.tthelp table{border-collapse:collapse;font:700 14px Consolas,monospace;text-align:center;width:100%}',
    '.tthelp td,.tthelp th{padding:3px 6px;border-bottom:1px solid #f1d9a6}',
    '.tthelp .ord{margin-top:6px;font:700 14px Consolas,monospace;color:#7a4b00}',
    '.ttask{display:flex;flex-direction:column;gap:8px;flex:1;min-width:300px;max-width:520px}',
    '.ttask .q2{font-weight:600;font-size:17px}',
    '.ttask .opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}.stepbox .ttask .opt{min-height:44px;font-size:16px;padding:6px 10px}',
    '.ttask .inp{width:110px}',
    '.tt.sm{font-size:15px;margin-top:8px}.tt.sm th{padding:4px 10px;font-size:13px}.tt.sm td{height:26px;min-width:36px}',
    '.stepbox>.task.step.ttstep>.qt{font-size:20px;margin-bottom:10px}',
    '@media (max-height:720px){.tt td{height:26px}.tt{font-size:16px}.tt th{padding:5px 10px}.stepbox>.task.step.ttstep>.qt{font-size:18px}}',
    '.sidehtml{display:flex;justify-content:center;align-items:center;flex:1}.sidehtml .tt.sm{font-size:19px;margin:0}.sidehtml .tt.sm td{height:30px;min-width:48px}.sidehtml .tt.sm th{font-size:15px;padding:6px 12px}',
    '.qvis .tt.sm td{height:21px}.qvis .tt.sm th{padding:3px 10px}',
    '.ttprog{color:var(--muted);font-size:13px;margin-top:6px}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var F = { not: function (a) { return a ? 0 : 1; }, and: function (a, b) { return a & b; }, or: function (a, b) { return a | b; },
    xor: function (a, b) { return a === b ? 0 : 1; }, imp: function (a, b) { return a === 1 && b === 0 ? 0 : 1; }, eq: function (a, b) { return a === b ? 1 : 0; } };
  function sets(vars) { var n = vars.length, out = []; for (var i = 0; i < (1 << n); i++) { var r = {}; vars.forEach(function (v, k) { r[v] = (i >> (n - 1 - k)) & 1; }); out.push(r); } return out; }
  function expected(t, pick) {
    var vars = pick(t.vars), cols = pick(t.cols);
    return sets(vars).map(function (r) { return { set: vars.map(function (v) { return r[v]; }), vals: cols.map(function (c) { return c.f(r); }) }; });
  }
  function bit(v) { return '<span class="bit ' + (v === 1 ? 'b1' : v === 0 ? 'b0' : 'be') + '">' + (v === 0 || v === 1 ? v : '') + '</span>'; }
  function helper() {
    var ops = [['¬A', function (a) { return F.not(a); }, 1], ['∧', F.and], ['∨', F.or], ['⊕', F.xor], ['→', F.imp], ['↔', F.eq]];
    var h = '<b>Опора</b><table><tr><th>A</th><th>B</th>' + ops.map(function (o) { return '<th>' + o[0] + '</th>'; }).join('') + '</tr>';
    sets(['A', 'B']).forEach(function (r) { h += '<tr><td>' + r.A + '</td><td>' + r.B + '</td>' + ops.map(function (o) { return '<td>' + (o[2] ? o[1](r.A) : o[1](r.A, r.B)) + '</td>'; }).join('') + '</tr>'; });
    return h + '</table><div class="ord">Порядок: ( ) ¬ ∧ ∨ ⊕ → ↔</div>';
  }

  T.ttable = {
    render: function (t, w, ctx) {
      var vars = ctx.pick(t.vars), cols = ctx.pick(t.cols), nv = vars.length, nc = nv + cols.length, rows = 1 << nv, inst = { vars: vars, cols: cols };
      var ex = expected(t, ctx.pick), oop = (ctx.oop() || !!t.fixSets) && t.oopSets !== false;
      inst.cells = ex.map(function (r) { return r.set.map(function (v) { return oop ? v : null; }).concat(cols.map(function () { return null; })); });
      inst.fixed = oop; w.classList.add('ttstep');
      if (t.expr) w.appendChild(ctx.el('div', 'ttexpr', esc(ctx.pick(t.expr))));
      var wrap = ctx.el('div', 'ttw'), tb = document.createElement('table'); tb.className = 'tt';
      var h = '<thead><tr><th></th>' + vars.map(function (v) { return '<th>' + v + '</th>'; }).join('') + '<th class="gap"></th>' + cols.map(function (c, i) { return '<th class="' + (i === cols.length - 1 ? 'fin' : '') + '">' + esc(c.h) + '</th>'; }).join('') + '</tr></thead><tbody>';
      for (var r = 0; r < rows; r++) {
        h += '<tr><td class="n">' + (r + 1) + '</td>';
        for (var c = 0; c < nc; c++) {
          if (c === nv) h += '<td class="gap"></td>';
          var fx = oop && c < nv;
          h += fx ? '<td class="fix">' + bit(inst.cells[r][c]) + '</td>' : '<td class="in' + (c === nc - 1 ? ' fincol' : '') + '" tabindex="0" data-r="' + r + '" data-c="' + c + '">' + bit(null) + '</td>';
        }
        h += '</tr>';
      }
      tb.innerHTML = h + '</tbody>'; wrap.appendChild(tb);
      if (ctx.oop() || t.fixSets) wrap.appendChild(ctx.el('div', 'tthelp', helper()));
      w.appendChild(wrap);
      var prog = ctx.el('div', 'ttprog'); w.appendChild(prog);
      function filled() { var k = 0; inst.cells.forEach(function (row) { row.forEach(function (v) { if (v !== null) k++; }); }); return k; }
      function upd() { prog.textContent = 'Заполнено клеток: ' + filled() + ' из ' + rows * nc; }
      function cell(r, c) { return tb.querySelector('td.in[data-r="' + r + '"][data-c="' + c + '"]'); }
      function set(td, v) { if (inst.locked) return; inst.cells[+td.dataset.r][+td.dataset.c] = v; td.innerHTML = bit(v); upd(); }
      function down(td) { var r = +td.dataset.r + 1, c = +td.dataset.c, nx = cell(r, c) || cell(0, c + 1); if (nx) nx.focus(); }
      tb.addEventListener('click', function (e) { var td = e.target.closest('td.in'); if (!td) return; var v = inst.cells[+td.dataset.r][+td.dataset.c]; set(td, v === null ? 0 : v === 0 ? 1 : 0); td.focus(); });
      tb.addEventListener('contextmenu', function (e) { var td = e.target.closest('td.in'); if (!td) return; e.preventDefault(); set(td, null); });
      tb.addEventListener('keydown', function (e) {
        var td = e.target.closest('td.in'); if (!td) return;
        if (e.key === '0' || e.key === '1') { e.preventDefault(); set(td, +e.key); down(td); }
        else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); set(td, null); }
        else if (e.key === 'ArrowDown' || e.key === 'Enter') { e.preventDefault(); down(td); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); var p = cell(+td.dataset.r - 1, +td.dataset.c); if (p) p.focus(); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); var q = cell(+td.dataset.r, +td.dataset.c + 1); if (q) q.focus(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); var z = cell(+td.dataset.r, +td.dataset.c - 1); if (z) z.focus(); }
      });
      upd(); inst.upd = upd;
      /* вопрос по таблице */
      var ask = ctx.pick(t.ask), askNum = ctx.pick(t.askNum);
      if (ask || askNum) {
        var box = ctx.el('div', 'ttask'); box.appendChild(ctx.el('div', 'q2', ask ? ask.q : askNum.q));
        if (ask) {
          var o = ctx.el('div', 'opts'); inst.sel = null;
          ask.o.forEach(function (x, j) { var b = ctx.el('span', 'opt' + (ask.mono ? ' mono' : ''), esc(x)); b.dataset.j = j; b.onclick = function () { if (inst.locked) return; inst.sel = j; o.querySelectorAll('.opt').forEach(function (y) { y.classList.toggle('sel', y === b); }); }; o.appendChild(b); });
          box.appendChild(o); inst.optBox = o;
        } else { inst.num = ctx.el('input', 'inp'); inst.num.type = 'number'; inst.num.min = 0; inst.num.max = 8; inst.num.inputMode = 'numeric'; box.appendChild(inst.num); }
        wrap.appendChild(box);
      }
      inst.tb = tb; inst.ex = ex;
      inst.empty = function () { return filled() < rows * nc || (ask && inst.sel === null) || (askNum && inst.num.value.trim() === ''); };
      inst.lock = function () { inst.locked = true; tb.classList.add('locked'); tb.querySelectorAll('td.in').forEach(function (td) { td.removeAttribute('tabindex'); }); if (inst.num) inst.num.disabled = true; };
      return inst;
    },
    solve: function (t, inst, ctx) {
      inst.tb.querySelectorAll('td.in').forEach(function (td) { var r = +td.dataset.r, c = +td.dataset.c, nv = inst.vars.length, v = c < nv ? inst.ex[r].set[c] : inst.ex[r].vals[c - nv]; inst.cells[r][c] = v; td.innerHTML = bit(v); });
      var ask = ctx.pick(t.ask), askNum = ctx.pick(t.askNum);
      if (ask) { var b = inst.optBox.querySelector('.opt[data-j="' + ask.k + '"]'); if (b) b.click(); }
      if (askNum) inst.num.value = String(askNum.a);
      inst.upd();
    },
    grade: function (t, inst, ctx) {
      var nv = inst.vars.length, ex = inst.ex, cols = inst.cols, mode = t.score || 'fin';
      var setsOk = ex.every(function (r, ri) { return r.set.every(function (v, k) { return inst.cells[ri][k] === v; }); });
      var colOk = cols.map(function (c, i) { return ex.every(function (r, ri) { return inst.cells[ri][nv + i] === r.vals[i]; }); });
      /* «итоговый столбец верен»: все наборы на месте и итог в каждой строке совпадает */
      var finOk = setsOk && colOk[cols.length - 1];
      inst.tb.querySelectorAll('td.in').forEach(function (td) { var r = +td.dataset.r, c = +td.dataset.c, want = c < nv ? ex[r].set[c] : ex[r].vals[c - nv]; td.classList.add(inst.cells[r][c] === want ? 'good' : 'bad'); });
      var crit = [], p = 0, title = ctx.pick(t.title) || ctx.pick(t.expr) || 'Таблица';
      if (mode === 'fin') { crit.push({ t: title + ': итоговый столбец верен', ok: finOk ? 1 : 0 }); p += finOk ? 1 : 0; }
      else cols.forEach(function (c, i) { var ok = setsOk && colOk[i]; crit.push({ t: (i === cols.length - 1 ? 'Итоговый столбец ' : 'Промежуточный столбец ') + c.h, ok: ok ? 1 : 0 }); if (ok) p++; });
      var ask = ctx.pick(t.ask), askNum = ctx.pick(t.askNum), ansTxt = '';
      if (ask) { var ok2 = inst.sel === ask.k; p += ok2 ? 1 : 0; ansTxt = inst.sel === null ? '—' : ask.o[inst.sel];
        var sb = inst.optBox.querySelector('.opt.sel'); if (sb) sb.classList.add(ok2 ? 'right' : 'wrong');
        crit.push({ t: title + ': ответ на вопрос («' + ask.o[ask.k] + '»), ответ ученика: ' + ansTxt, ok: ok2 ? 1 : 0 }); }
      if (askNum) { var v = inst.num.value.trim(), ok3 = v !== '' && +v === askNum.a; p += ok3 ? 1 : 0; ansTxt = v || '—';
        crit.push({ t: 'Ответ на вопрос (' + askNum.a + '), ответ ученика: ' + ansTxt, ok: ok3 ? 1 : 0 }); }
      var heads = inst.vars.concat(cols.map(function (c) { return c.h; }));
      var text = [heads.join(' | ')].concat(inst.cells.map(function (row) { return row.map(function (v, i) { var s = v === null ? '·' : String(v); return s + new Array(Math.max(0, heads[i].length - s.length) + 1).join(' '); }).join(' | '); })).join('\n');
      return { pts: p, answer: title + ': ' + inst.cells.map(function (r) { return r.map(function (v) { return v === null ? '_' : v; }).join(''); }).join('/') + (ansTxt ? ' ? ' + ansTxt : ''),
        code: { title: title + (inst.fixed ? ' · с опорами' : ''), code: text + (ansTxt ? '\n\nОтвет на вопрос: ' + ansTxt : ''), got: setsOk ? '' : 'наборы записаны с ошибкой' }, crit: crit };
    }
  };
  /* маленькая статическая таблица для вопросов («Найди ошибку») */
  function mini(head, rows) {
    return '<table class="tt sm"><thead><tr>' + head.map(function (x, i) { return '<th class="' + (i === head.length - 1 ? 'fin' : '') + '">' + x + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + r.map(function (v) { return '<td>' + bit(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }
  CMU.tt = { F: F, sets: sets, expected: expected, bit: bit, mini: mini };
})(CMU.types, CMU.util);
