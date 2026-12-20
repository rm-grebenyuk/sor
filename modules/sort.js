/* «Цифровой маршрут урока» — алгоритмы сортировки (10 класс).
   CMU.sort — расчёт трассировок (ответы считает код, а не вписываются вручную) и наглядный список-«столбики».
   Тип задания 'passes' — состояние списка после каждого прохода: ученик собирает каждую строку целиком из чисел списка. */
(function (T, U) {
  'use strict';
  var esc = U.esc;

  function bubble(a0, flag, desc) {
    var a = a0.slice(), n = a.length, states = [], swaps = [], cmp = 0, sw = 0;
    for (var i = 0; i < n - 1; i++) {
      var s = 0;
      for (var j = 0; j < n - 1 - i; j++) { cmp++; if (desc ? a[j] < a[j + 1] : a[j] > a[j + 1]) { var x = a[j]; a[j] = a[j + 1]; a[j + 1] = x; s++; sw++; } }
      states.push(a.slice()); swaps.push(s);
      if (flag && s === 0) break;
    }
    var sortedAfter = 0; for (var k = 0; k < states.length; k++) if (states[k].join() === a.slice().sort(function (p, q) { return desc ? q - p : p - q; }).join()) { sortedAfter = k + 1; break; }
    return { states: states, swaps: swaps, cmp: cmp, sw: sw, sortedAfter: sortedAfter };
  }
  /* список столбиками: done — сколько элементов в конце уже на месте; hi — индексы подсветки */
  function bars(a, o) {
    o = o || {}; var mx = Math.max.apply(null, a), n = a.length, done = o.done || 0, hi = o.hi || [];
    return '<div class="sbars">' + a.map(function (v, i) {
      var cls = i >= n - done ? ' ok' : hi.indexOf(i) >= 0 ? ' hi' : '';
      return '<div class="sb' + cls + '"><i style="height:' + Math.round(18 + v / mx * 62) + 'px"></i><b>' + v + '</b></div>';
    }).join('') + '</div>' + (o.cap ? '<div class="scap">' + o.cap + '</div>' : '');
  }
  /* сортировка выбором: на i-м проходе ищем минимум (desc — максимум) среди i…n-1 и меняем с a[i];
     если нужное число уже на своём месте — обмена нет */
  function select(a0, desc) {
    var a = a0.slice(), n = a.length, states = [], swaps = [], picks = [], cmp = 0, sw = 0;
    for (var i = 0; i < n - 1; i++) {
      var m = i;
      for (var j = i + 1; j < n; j++) { cmp++; if (desc ? a[j] > a[m] : a[j] < a[m]) m = j; }
      picks.push(a[m]);
      if (m !== i) { var x = a[i]; a[i] = a[m]; a[m] = x; swaps.push(1); sw++; } else swaps.push(0);
      states.push(a.slice());
    }
    return { states: states, swaps: swaps, picks: picks, cmp: cmp, sw: sw };
  }
  function run(t, a0) { return t.alg === 'select' ? select(a0) : t.alg === 'selectDesc' ? select(a0, true) : t.alg === 'bubbleDesc' ? bubble(a0, false, true) : bubble(a0); }
  CMU.sort = { bubble: bubble, select: select, bars: bars };

  var css = '.sbars{display:flex;gap:8px;align-items:flex-end;margin:6px 0 4px}.sb{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:38px}' +
    '.sb i{display:block;width:30px;border-radius:6px 6px 2px 2px;background:#c7d2fe}.sb b{font:700 15px Consolas,monospace;color:#1f2937}.sb.hi i{background:#f59e0b}.sb.ok i{background:#14b8a6}' +
    '.scap{font-size:13px;color:#6b7280}' +
    '.spas{display:flex;flex-direction:column;gap:8px;margin-top:6px}.spr{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.spr>span.l{min-width:150px;font-size:14px;color:#4b5563;font-weight:600}' +
    '.scells{display:flex;align-items:center;gap:2px}.scl{min-width:42px;height:38px;border:1.5px solid #c7cbe0;border-radius:8px;display:flex;align-items:center;justify-content:center;font:700 17px Consolas,monospace;background:#fff;color:#1f2937}' +
    '.spr.init .scl{background:#f3f4f8;color:#6b7280}.sx{width:22px;height:26px;border:0;background:transparent;color:#6366f1;font-size:15px;cursor:pointer;border-radius:6px;padding:0}' +
    '.sx:hover{background:#eef0ff}.spr.lk .sx{visibility:hidden}.srs{border:1px solid #d6d8e6;background:#fff;border-radius:999px;padding:3px 10px;font-size:12px;cursor:pointer;color:#6b7280}' +
    '.sctr{display:flex;justify-content:center}.scol{display:flex;flex-direction:column;align-items:center}.sctr .spas{align-items:flex-start}' +
    '.spool{display:flex;gap:6px;margin-left:14px;padding-left:14px;border-left:2px dashed #e2e4f0}.sch{min-width:42px;height:38px;border:0;border-radius:999px;background:#eef0ff;color:#4338ca;font:700 16px Consolas,monospace;cursor:pointer;box-shadow:0 1px 3px rgba(67,56,202,.18)}' +
    '.sch:hover{background:#4338ca;color:#fff}.sch.used{opacity:.25;cursor:default;box-shadow:none}.scl.emp{border-style:dashed;background:#fafbff}.scl.nx{border-color:#f5a524;box-shadow:0 0 0 3px #fdecc8}button.scl{cursor:pointer}button.scl:hover{border-color:#ef4444}' +
    '.spr.shid{opacity:.35;pointer-events:none}.spr.shid .spool,.spr.shid .srs{visibility:hidden}.spr.fl .spool{visibility:hidden}.spas .scells{gap:6px}.spr.lk .spool,.spr.lk .srs{display:none}.shint{font-size:14px;color:#6b7280;text-align:center;margin:10px auto 4px;max-width:760px}' +
    '.spr.right .scl{border-color:#10b981;background:#ecfdf5}.spr.wrong .scl{border-color:#ef4444;background:#fef2f2}.scl.mv{animation:smv .25s ease}@keyframes smv{from{transform:translateY(-6px)}to{transform:none}}';
  if (typeof document !== 'undefined') { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }

  /* ---- проходы пузырьковой сортировки: t.list, t.rows (сколько проходов), pts = число верных строк.
     Ученик собирает каждую строку целиком: выполняет проход в уме или на черновике и нажимает числа в нужном порядке.
     Следующая строка открывается только после заполнения текущей; готовых состояний и пошаговых обменов нет. ---- */
  function mix(a, seed) { var b = a.map(function (v, i) { return i; }), x = seed * 9301 + 49297;
    for (var i = b.length - 1; i > 0; i--) { x = (x * 9301 + 49297) % 233280; var j = Math.floor(x / 233280 * (i + 1)), t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
  T.passes = {
    render: function (t, w, ctx) {
      var a0 = ctx.pick(t.list), n = a0.length, R = t.rows || 3, inst = { rows: [] };
      if (t.showBars !== false) w.appendChild(ctx.el('div', 'sctr', '<div class="scol">' + bars(a0, { cap: 'Исходный список' }) + '</div>'));
      var box = ctx.el('div', 'spas');
      box.appendChild(ctx.el('div', 'spr init', '<span class="l">Исходный список</span><div class="scells">' + a0.map(function (v) { return '<span class="scl">' + v + '</span>'; }).join('') + '</div>'));
      var rowsEl = [];
      for (var r = 0; r < R; r++) inst.rows.push([]);   /* в строке — индексы чисел из a0 в порядке выбора */
      function full(r) { return inst.rows[r].length === n; }
      function draw() {
        rowsEl.forEach(function (el, r) {
          var open = r === 0 || full(r - 1); el.classList.toggle('shid', !open); el.classList.toggle('fl', full(r));
          var sel = inst.rows[r], h = '';
          for (var i = 0; i < n; i++) h += i < sel.length ? '<button type="button" class="scl fill" data-k="' + i + '" title="Убрать число">' + a0[sel[i]] + '</button>' : '<span class="scl emp' + (i === sel.length && open ? ' nx' : '') + '"></span>';
          el.querySelector('.scells').innerHTML = h;
          el.querySelector('.spool').innerHTML = mix(a0, r + 3).map(function (k) { var used = sel.indexOf(k) >= 0;
            return '<button type="button" class="sch' + (used ? ' used' : '') + '" data-k="' + k + '"' + (used ? ' disabled' : '') + '>' + a0[k] + '</button>'; }).join('');
        });
      }
      for (var r2 = 0; r2 < R; r2++) (function (r) {
        var el = ctx.el('div', 'spr', '<span class="l">После ' + (r + 1) + '-го прохода</span><div class="scells"></div><div class="spool"></div><button type="button" class="srs" title="Очистить строку">✕</button>');
        rowsEl.push(el); box.appendChild(el);
        el.onclick = function (e) {
          if (inst.locked) return; var b;
          if ((b = e.target.closest('.sch')) && !b.disabled && inst.rows[r].length < n) inst.rows[r].push(+b.dataset.k);
          else if ((b = e.target.closest('.scl.fill'))) inst.rows[r].splice(+b.dataset.k, 1);
          else if (e.target.closest('.srs')) inst.rows[r] = [];
          else return;
          for (var k = r + 1; k < R; k++) if (!full(k - 1)) inst.rows[k] = [];
          draw();
        };
      })(r2);
      w.appendChild(ctx.el('div', 'shint', 'Выполните проход в уме или на черновике, затем нажимайте числа справа в том порядке, в каком они будут стоять после прохода. Нажатие на число в строке убирает его. Следующая строка откроется, когда заполните текущую.'));
      var wrap = ctx.el('div', 'sctr'); wrap.appendChild(box); w.appendChild(wrap);
      draw();
      inst.rowsEl = rowsEl; inst.draw = draw; inst.a0 = a0;
      inst.val = function (r) { return inst.rows[r].map(function (k) { return a0[k]; }); };
      inst.empty = function () { return !inst.rows[0].length; };
      inst.lock = function () { inst.locked = true; rowsEl.forEach(function (e) { e.classList.add('lk'); e.classList.remove('shid'); }); };
      return inst;
    },
    solve: function (t, inst, ctx) { var a0 = ctx.pick(t.list), S = run(t, a0).states;
      inst.rows.forEach(function (_, r) { inst.rows[r] = S[r].map(function (v) { return a0.indexOf(v); }); }); inst.draw(); },
    grade: function (t, inst, ctx) {
      var R0 = run(t, ctx.pick(t.list)), S = R0.states, n = 0, crit = [], V = inst.rows.map(function (_, r) { return inst.val(r); });
      /* сортировка выбором: часть учеников не считает проходом шаг без обмена — засчитываем и такое прочтение, если оно даёт больше верных строк */
      if (/^select/.test(t.alg || '') && R0.swaps) { var A = R0.states.filter(function (_, i) { return R0.swaps[i]; }), cnt = function (Q) { return V.filter(function (a, r) { return Q[r] && a.join() === Q[r].join(); }).length; };
        if (cnt(A) > cnt(S)) S = A.concat(S.slice(A.length)); }
      V.forEach(function (a, r) { var ok = a.join() === S[r].join(); if (ok) n++; inst.rowsEl[r].classList.add(ok ? 'right' : 'wrong');
        crit.push({ t: 'после ' + (r + 1) + '-го прохода: [' + a.join(', ') + ']' + (ok ? '' : ' (верно [' + S[r].join(', ') + '])'), ok: ok ? 1 : 0 }); });
      var got = V.map(function (a, r) { return (r + 1) + ': [' + a.join(', ') + ']'; }).join('; ');
      var right = V.map(function (a, r) { return (r + 1) + ': [' + S[r].join(', ') + ']'; }).join('; ');
      return { pts: t.all ? (n === V.length ? (t.pts || 1) : 0) : n, answer: got, crit: crit,
        item: { q: ctx.pick(t.q), o: n === V.length ? [esc(got)] : [esc(got), 'верно: ' + esc(right)], s: 0, k: n === V.length ? 0 : 1 } };
    }
  };
})(CMU.types, CMU.util);
