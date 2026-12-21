/* «Цифровой маршрут урока» — модуль Python.
   Внешний вид — IDLE (Windows): окно редактора и окно IDLE Shell. Код выполняется в браузере (Pyodide).
   Pyodide ищется сначала в папке pyodide/ рядом с движком (если страница открыта через http),
   затем в интернете (CDN). Проверка пропусков и строк — по тексту кода и работает без Python. */
(function (T, U) {
  'use strict';
  var esc = U.esc;
  var VER = '3.12.1', USER_DIR = 'C:\\Users\\Ученик\\Desktop\\';

  /* ---------- стили окна IDLE ---------- */
  var css = [
    '.idlew{background:#fff;border:1px solid #b9b9c3;border-radius:8px;box-shadow:0 8px 22px rgba(20,20,40,.14),0 1px 2px rgba(20,20,40,.08);display:flex;flex-direction:column;min-height:0;overflow:hidden;font-family:"Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;color:#000}',
    '.idlew .tb{display:flex;align-items:center;height:30px;background:#f3f3f3;font-size:12px;padding-left:10px;gap:8px;flex:none;user-select:none}',
    '.idlew .tb .ic{width:16px;height:16px;flex:none}',
    '.idlew .tb .itt{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.idlew .tb .wc{display:flex;height:100%}',
    '.idlew .tb .wc span{width:40px;display:flex;align-items:center;justify-content:center;font-size:11px;color:#333}',
    '.idlew .tb .wc span:last-child:hover{background:#e81123;color:#fff}',
    '.idlew .mb{display:flex;gap:0;font-size:12px;background:#fff;border-bottom:1px solid #e5e5e5;flex:none;user-select:none;position:relative}',
    '.idlew .mb span{padding:3px 8px;cursor:default}.idlew .mb span.run{cursor:pointer}.idlew .mb span.run:hover,.idlew .mb span.run.open{background:#cce4f7}',
    '.idlew .mdd{position:absolute;top:22px;z-index:5;background:#f9f9f9;border:1px solid #c8c8c8;box-shadow:2px 3px 8px rgba(0,0,0,.18);font-size:12px;min-width:210px;padding:2px 0;display:none}',
    '.idlew .mdd.open{display:block}.idlew .mdd div{display:flex;justify-content:space-between;padding:4px 22px 4px 26px;cursor:pointer}.idlew .mdd div:hover{background:#cce4f7}.idlew .mdd div.dis{color:#999;cursor:default;background:none}',
    '.idlew .ebody{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:auto minmax(0,1fr);align-items:start;font-family:Consolas,"Courier New",monospace;font-size:15px;line-height:1.5}',
    '.idlew .gut{background:#fff;color:#7a7a7a;text-align:right;padding:4px 8px 4px 10px;user-select:none;border-right:1px solid #e3e3e3;min-height:100%}',
    '.idlew .area{position:relative;min-height:100%}',
    '.idlew .ebody.rows{align-content:stretch;align-items:stretch}',
    '.opt.sel code{background:rgba(255,255,255,.2)!important;color:#fff!important}',
    '.gsvg line.ed.nw{stroke:#f5a524!important;stroke-width:4!important;stroke-dasharray:8 6}',
    '.leftbox{background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px;flex:1 1 auto;display:flex;align-items:center;justify-content:center}.leftbox table{font-size:16px;width:100%}.leftbox td,.leftbox th{padding:6px 4px}',
    '.idlew .ebody.rows>.gn{color:#7a7a7a;text-align:right;padding:0 8px 0 10px;user-select:none;border-right:1px solid #e3e3e3;background:#fff}',
    '.idlew .ebody.rows>.ln{padding:0 8px;white-space:pre-wrap;overflow-wrap:anywhere;min-width:0}',
    '.idlew .ebody.rows>.gn:first-child,.idlew .ebody.rows>.gn:first-child+.ln{padding-top:4px}',
    '.idlew .hl,.idlew .ta{box-sizing:border-box;margin:0;padding:4px 8px;font:inherit;line-height:inherit;white-space:pre-wrap;overflow-wrap:anywhere;tab-size:4;border:0;width:100%;letter-spacing:0}',
    '.idlew .hl{position:absolute;inset:0;pointer-events:none;color:#000}',
    '.idlew .hl .L{display:block}',
    '.idlew .ta{position:relative;display:block;resize:none;background:transparent;color:transparent;caret-color:#000;outline:none;overflow:hidden;min-height:100%}',
    '.idlew .ta::selection{background:#c3d7f5;color:transparent}',
    '.idlew .sb{flex:none;display:flex;justify-content:flex-end;gap:14px;font-size:11px;color:#333;background:#f0f0f0;border-top:1px solid #e0e0e0;padding:2px 12px}',
    '.idlew.ro .ebody{font-size:14.5px}',
    '.gapph{display:inline-block;padding:0 6px;margin:0 6px;border-radius:6px;background:#eef0ff;color:#4338ca;font-weight:700}',
    '.gapbox{display:flex;flex-direction:column;gap:10px;margin-top:12px}.gaprow{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.gaprow>span{font-weight:700;color:#3730a3;min-width:110px}',
    '.gaprow .gapin{flex:1 1 220px;min-width:0;width:auto!important;height:44px;border:1.5px solid #c7cbe0;border-radius:10px;padding:0 12px;font:16px Consolas,"Courier New",monospace;background:#fff;color:#1f2937}.gaprow .gapin:focus{outline:none;border-color:#4338ca;box-shadow:0 0 0 3px #e0e7ff}',
    '.gaprow .gapin.good{border-color:#10b981;background:#ecfdf5}.gaprow .gapin.bad{border-color:#ef4444;background:#fef2f2}',
    '.idlew .sb{flex-direction:row;align-items:center;min-width:0}',
    '.py-k{color:#ff7700}.py-b{color:#900090}.py-s{color:#00aa00}.py-c{color:#dd0000}.py-d{color:#0000ff}.py-bl{background:#fff1a8;outline:1px dashed #d9a400}',
    '.idlew.sh .ebody{display:block;padding:4px 8px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px}',
    '.idlew.sh .o{color:#0000ff}.idlew.sh .e{color:#c00000}.idlew.sh .n{color:#7a7a7a}.idlew.sh .p{color:#000}',
    '.idlew .gap{font:inherit;border:0;border-bottom:2px solid #4338ca;background:#eef0fb;color:#000;padding:0 4px;width:4ch;min-width:4ch;outline:none;transition:width .1s;border-radius:3px 3px 0 0}',
    '.idlew .gap:disabled{background:#f4f4f4}.idlew .gap.good{border-color:#16a34a;background:#e9f9ef}.idlew .gap.bad{border-color:#dc2626;background:#fdeeee}',
    '.pyw{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:12px;flex:1;min-height:0}',
    '.pyw.stack{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1.5fr) minmax(0,1fr)}',
    '.pyw.one{grid-template-columns:minmax(0,1fr)}',
    '.pyctl{display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap}',
    '.pyctl .note{color:var(--muted);font-size:14px}',
    '.pyctl .note code{background:var(--pri2);color:#3730a3;padding:1px 6px;border-radius:6px}',
    '.pyhint{display:none;border-left:4px solid var(--acc);background:var(--acc2);border-radius:0 10px 10px 0;padding:8px 12px;margin-top:8px;font-size:15px}.pyhint.on{display:block}',
    '.pyres{font-size:14px;margin-top:6px}',
    '.task.step.py{flex:1 1 auto;min-height:0}',
    '.ref>.task.info.pyplay{display:flex;flex-direction:column;justify-content:flex-start;padding:0;background:none;border:0;box-shadow:none}',
    '.qt .qsub{font-size:15px;font-weight:400;color:var(--muted);margin-top:4px;line-height:1.4}',
    '.stepbox>.task.step.py>.qt{font-size:21px;margin-bottom:10px}',
    '.idlew .ebody{font-size:14.5px;line-height:1.42}',
    '.stepbox:has(>.task.step.py:not(.scr-off)){flex:1 1 auto;min-height:0}',
    '.stepbox>.task.step.py{display:flex;flex-direction:column}',
    '.ref .idlew{flex:1 1 0;min-height:0;margin:0}',
    '.pygraph{flex:1 1 0;min-height:0;display:flex;flex-direction:column;background:#fff;border:1px solid var(--line);border-radius:14px;padding:6px}.pygraph .gsvg{flex:1;min-height:0;width:100%;height:100%}',
    '.ref .side.hid{display:none!important}',
    '.pymodal{position:fixed;inset:0;z-index:50;background:rgba(20,20,45,.45);display:flex;align-items:center;justify-content:center;padding:24px}',
    '.pmbox{background:#fff;border-radius:18px;box-shadow:0 24px 60px rgba(20,20,60,.35);width:min(720px,calc(92vw / var(--z, 1)));max-height:calc(86vh / var(--z, 1));display:flex;flex-direction:column;padding:14px 16px 16px;gap:10px}',
    '.pmhd{display:flex;justify-content:space-between;align-items:center;font-size:17px;color:#1e1b4b}',
    '.pmx{border:0;background:var(--pri2);color:#3730a3;width:34px;height:34px;border-radius:50%;font-size:16px;cursor:pointer}.pmx:hover{background:#dfe2fb}',
    '.pmbox .idlew{max-height:calc(70vh / var(--z, 1))}.pmbox .idlew .ebody{font-size:16px}',
    '.ref .side.pyside{display:flex;flex-direction:column;justify-content:flex-start;gap:10px;background:none;border:0;padding:0;overflow:visible}',
    '.ref .side.pyside>.pygraph .gsvg{max-height:none}.ref .side.pyside>.pygraph .gcap{display:block;text-align:center;color:var(--muted);font-size:14px}',
    '.trt{border-collapse:collapse;width:100%;font-size:16px}.trt th,.trt td{border:1px solid var(--line);padding:6px 10px;text-align:left}.trt th{background:var(--pri2);color:#3730a3;font-size:14px}',
    '.trt td.mono,.trt td:first-child{font-family:Consolas,monospace}',
    '.trt input{font:15px Consolas,monospace;width:100%;border:1px solid var(--line);border-radius:8px;padding:6px 8px}',
    '.trt input.right{border-color:var(--ok);background:var(--ok2)}.trt input.wrong{border-color:var(--bad);background:var(--bad2)}',
    '.parsons{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;flex:1;min-height:0}',
    '.parsons .pool{display:flex;flex-direction:column;gap:6px;overflow:auto;min-height:0}',
    '.parsons .lbl{font-size:13px;font-weight:700;color:#3730a3;text-transform:uppercase;letter-spacing:.03em;margin-bottom:6px}',
    '.pl{display:block;text-align:left;font:14.5px Consolas,"Courier New",monospace;white-space:pre;background:#fff;border:1px solid var(--line);border-radius:8px;padding:6px 10px;cursor:pointer;color:#000}',
    '.pl:hover{border-color:var(--pri);background:#f7f7ff}',
    '.pcol{display:flex;flex-direction:column;min-height:0;gap:8px}',
    /* СОР: компактнее, чтобы всё помещалось без прокрутки */
    'body.sorOn .stepbox>.task.step>.qt{font-size:19px;line-height:1.3;margin-bottom:10px}',
    'body.sorOn .stepbox>.task.step>.qt.lq{font-size:18px}',
    'body.sorOn .stepbox>.task.step.py>.qt{font-size:17px;margin-bottom:8px}',
    'body.sorOn .qt .qsub{font-size:13.5px;margin-top:2px}',
    'body.sorOn .stepbox>.task.step{padding:14px 18px;margin-bottom:8px}',
    'body.sorOn .stepbox .opts{gap:8px}',
    'body.sorOn .stepbox .opt{min-height:44px;padding:8px 12px;font-size:15.5px;border-radius:12px}',
    'body.sorOn .stepbox .opts.long .opt{min-height:36px;padding:6px 12px;font-size:14.5px}',
    'body.sorOn .parsons .pool{gap:4px}',
    'body.sorOn .pl{padding:4px 10px;font-size:14px}',
    'body.sorOn .parsons .lbl{margin-bottom:2px;font-size:12px}',
    'body.sorOn .parsons{gap:10px}',
    'body.sorOn .task.step.py>.qt+*{margin-top:0}',
    'body.sorOn .pyctl{margin-top:6px}',
    'body.sorOn .pyctl .pill{padding:7px 16px;font-size:14px}',
    'body.sorOn .idlew .ebody{font-size:13.5px;line-height:1.32}',
    'body.sorOn .idlew .tb{height:26px}',
    'body.sorOn .idlew .sb{display:none}',
    'body.sorOn .idlew.sh .ebody{font-size:12.5px;line-height:1.3}',
    'body.sorOn .idlew .mb span{padding:1px 8px}',
    'body.sorOn .stepnav span{padding:2px 10px;font-size:12.5px}',
    'body.sorOn .stepbox select.match{font-size:14.5px;padding:6px 8px}',
    'body.sorOn .stepbox .inp{font-size:16px;padding:8px 12px}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- подсветка как в IDLE ---------- */
  var RE = /("[^"\n]*"?|'[^'\n]*'?)|(#.*$)|\b(def|class|return|while|for|in|if|not|else|elif|None|True|False|and|or|is|break|continue|pass|import|from|as|with|lambda|global|try|except|finally|raise|yield|del|assert|nonlocal)\b|\b(print|len|range|list|dict|str|int|float|type|isinstance|sum|min|max|abs|input|repr|sorted|set|tuple|bool|round|enumerate|zip|map)\b(?=\s*\()|(___)/gm;
  function hl(src) {
    var o = '', last = 0, m, defNext = false; RE.lastIndex = 0;
    while ((m = RE.exec(src)) !== null) {
      if (m[0] === '') { RE.lastIndex++; continue; }
      var between = src.slice(last, m.index);
      if (defNext) { between = between.replace(/^(\s+)([A-Za-z_]\w*)/, function (_, sp, nm) { return sp + '\u0000' + nm + '\u0001'; }); defNext = false; }
      o += esc(between).replace(/\u0000/g, '<span class="py-d">').replace(/\u0001/g, '</span>');
      if (m[1]) o += '<span class="py-s">' + esc(m[1]) + '</span>';
      else if (m[2]) o += '<span class="py-c">' + esc(m[2]) + '</span>';
      else if (m[3]) { o += '<span class="py-k">' + m[3] + '</span>'; if (m[3] === 'def' || m[3] === 'class') defNext = true; }
      else if (m[4]) o += '<span class="py-b">' + m[4] + '</span>';
      else if (m[5]) o += '<span class="py-bl">___</span>';
      last = RE.lastIndex;
    }
    var tail = src.slice(last);
    if (defNext) tail = tail.replace(/^(\s+)([A-Za-z_]\w*)/, function (_, sp, nm) { return sp + '\u0000' + nm + '\u0001'; });
    return o + esc(tail).replace(/\u0000/g, '<span class="py-d">').replace(/\u0001/g, '</span>');
  }

  var ICON = '<svg class="ic" viewBox="0 0 16 16"><path d="M7.9 1C4.4 1 4.6 2.5 4.6 2.5v1.6h3.4v.5H3.2S1 4.3 1 7.9s1.9 3.4 1.9 3.4h1.1V9.6s-.1-1.9 1.9-1.9h3.3s1.8 0 1.8-1.8V2.9S11.3 1 7.9 1zM6 2.1a.6.6 0 110 1.2.6.6 0 010-1.2z" fill="#3776ab"/><path d="M8.1 15c3.5 0 3.3-1.5 3.3-1.5v-1.6H8v-.5h4.8s2.2.3 2.2-3.3-1.9-3.4-1.9-3.4H12v1.7s.1 1.9-1.9 1.9H6.8S5 8.3 5 10.1v3s-.3 1.9 3.1 1.9zm1.9-1.1a.6.6 0 110-1.2.6.6 0 010 1.2z" fill="#ffd43b"/></svg>';
  function frame(title, menus, cls) {
    var w = document.createElement('div'); w.className = 'idlew' + (cls ? ' ' + cls : '');
    w.innerHTML = '<div class="tb">' + ICON + '<span class="itt">' + esc(title) + '</span><span class="wc"><span>&#x2014;</span><span>&#x25A2;</span><span>&#x2715;</span></span></div>' +
      '<div class="mb">' + menus.map(function (m) { return '<span' + (m === 'Run' ? ' class="run"' : '') + '>' + m + '</span>'; }).join('') + '</div>';
    return w;
  }
  var EMENU = ['File', 'Edit', 'Format', 'Run', 'Options', 'Window', 'Help'], SMENU = ['File', 'Edit', 'Shell', 'Debug', 'Options', 'Window', 'Help'];
  function etitle(file, dirty) { return (dirty ? '*' : '') + file + ' - ' + USER_DIR + file + ' (' + VER + ')'; }

  /* только чтение: листинг кода в окне IDLE (для вопросов и образцов) */
  function view(lines, file) {
    lines = [].concat(lines);
    var w = frame(etitle(file || 'main.py'), EMENU, 'ro');
    var b = document.createElement('div'); b.className = 'ebody';
    /* номер и текст строки — в одной строке сетки: при переносе длинной строки номера не сползают */
    b.classList.add('rows'); b.style.gridTemplateRows = 'repeat(' + lines.length + ', auto) 1fr';
    b.innerHTML = lines.map(function (l, i) { return '<div class="gn">' + (i + 1) + '</div><div class="ln">' + (hl(l) || ' ') + '</div>'; }).join('') + '<div class="gn gf"></div><div class="ln gf"></div>';
    w.appendChild(b);
    var sb = document.createElement('div'); sb.className = 'sb'; sb.innerHTML = '<span>Ln: 1</span><span>Col: 0</span>'; w.appendChild(sb);
    return w;
  }

  /* редактор IDLE */
  function editor(text, file, opt) {
    opt = opt || {};
    var w = frame(etitle(file), EMENU), dirty = false;
    var dd = document.createElement('div'); dd.className = 'mdd';
    dd.innerHTML = '<div class="dis"><span>Run... Customized</span><span>Shift+F5</span></div><div class="go"><span>Run Module</span><span>F5</span></div><div class="dis"><span>Check Module</span><span>Alt+X</span></div>';
    var mb = w.querySelector('.mb'), runM = mb.querySelector('.run'); mb.appendChild(dd); dd.style.left = runM.offsetLeft + 'px';
    runM.onclick = function (e) { e.stopPropagation(); dd.style.left = runM.offsetLeft + 'px'; dd.classList.toggle('open'); runM.classList.toggle('open'); };
    document.addEventListener('click', function () { dd.classList.remove('open'); runM.classList.remove('open'); });
    dd.querySelector('.go').onclick = function () { dd.classList.remove('open'); runM.classList.remove('open'); if (opt.onRun) opt.onRun(); };
    var b = document.createElement('div'); b.className = 'ebody';
    b.innerHTML = '<div class="gut"></div><div class="area"><pre class="hl" aria-hidden="true"></pre><textarea class="ta" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="soft"></textarea></div>';
    w.appendChild(b);
    var sb = document.createElement('div'); sb.className = 'sb'; sb.innerHTML = '<span class="ln">Ln: 1</span><span class="cl">Col: 0</span>'; w.appendChild(sb);
    var ta = b.querySelector('textarea'), pre = b.querySelector('pre'), gut = b.querySelector('.gut'), tt = w.querySelector('.itt');
    ta.value = text;
    function pos() { var v = ta.value.slice(0, ta.selectionStart), ls = v.split('\n'); sb.querySelector('.ln').textContent = 'Ln: ' + ls.length; sb.querySelector('.cl').textContent = 'Col: ' + ls[ls.length - 1].length; }
    function draw() {
      var L = ta.value.split('\n');
      pre.innerHTML = L.map(function (l) { return '<span class="L">' + (hl(l) || ' ') + '</span>'; }).join('');
      ta.style.height = '0px'; ta.style.height = Math.max(pre.scrollHeight, ta.scrollHeight) + 'px';
      var sp = pre.children, g = '', pr = pre.getBoundingClientRect(), z = (pre.offsetWidth && pr.width / pre.offsetWidth) || 1; /* масштаб страницы (zoom) */
      for (var i = 0; i < sp.length; i++) g += '<div style="height:' + (sp[i].getBoundingClientRect().height / z) + 'px">' + (i + 1) + '</div>';
      gut.innerHTML = g;
    }
    function setDirty(d) { dirty = d; tt.textContent = etitle(file, d); }
    function ins(t) {
      ta.focus(); var ok = false;
      try { ok = document.execCommand('insertText', false, t); } catch (e) { ok = false; }
      if (!ok) { ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); draw(); }
    }
    ta.addEventListener('input', function () { draw(); pos(); if (!dirty) setDirty(true); });
    ta.addEventListener('keyup', pos); ta.addEventListener('click', pos);
    ta.addEventListener('keydown', function (e) {
      if (ta.readOnly) return;
      if (e.key === 'Tab') { e.preventDefault(); ins('    '); return; }
      if (e.key === 'Enter' && !e.ctrlKey) {
        e.preventDefault();
        var p = ta.selectionStart, ls = ta.value.lastIndexOf('\n', p - 1) + 1, line = ta.value.slice(ls, p), ind = (line.match(/^ */) || [''])[0];
        if (/:\s*(#.*)?$/.test(line)) ind += '    ';
        else if (/^\s*(return|pass|break|continue|raise)\b/.test(line)) ind = ind.slice(4);
        ins('\n' + ind); return;
      }
      if (e.key === 'Backspace' && ta.selectionStart === ta.selectionEnd) {
        var p2 = ta.selectionStart, ls2 = ta.value.lastIndexOf('\n', p2 - 1) + 1, before = ta.value.slice(ls2, p2);
        if (before.length && /^ +$/.test(before) && before.length % 4 === 0) { e.preventDefault(); ta.setSelectionRange(p2 - 4, p2); ins(''); return; }
      }
      if (e.key === 'F5' || (e.ctrlKey && e.key === 'Enter')) { e.preventDefault(); if (opt.onRun) opt.onRun(); }
    });
    ta.addEventListener('dblclick', function () {
      var v = ta.value, p = ta.selectionStart;
      for (var k = Math.max(0, p - 3); k <= p; k++) if (v.substr(k, 3) === '___') { ta.setSelectionRange(k, k + 3); return; }
    });
    setTimeout(draw, 0);
    if (window.ResizeObserver) { var lw = 0; new ResizeObserver(function () { var x = ta.clientWidth; if (x && x !== lw) { lw = x; draw(); } }).observe(ta); }
    return {
      el: w,
      get: function () { return ta.value; },
      set: function (t) { ta.value = t; draw(); },
      saved: function () { setDirty(false); },
      lock: function () { ta.readOnly = true; w.classList.add('locked'); },
      redraw: draw
    };
  }

  /* окно IDLE Shell */
  var BANNER = 'Python ' + VER + ' (tags/v3.12.1:2305ca5, Dec  7 2023, 22:03:25) [MSC v.1937 64 bit (AMD64)] on win32\nType "help", "copyright", "credits" or "license()" for more information.\n';
  function shell() {
    var w = frame('IDLE Shell ' + VER, SMENU, 'sh'), b = document.createElement('div'); b.className = 'ebody';
    /* в окне Shell — только результат работы программы: без приветствия Python, «RESTART» и «>>>» */
    b.innerHTML = ''; w.appendChild(b);
    var sb = document.createElement('div'); sb.className = 'sb'; sb.innerHTML = '<span>Ln: 1</span><span>Col: 0</span>'; w.appendChild(sb);
    var cur = null;
    return {
      el: w,
      restart: function (file) {
        b.innerHTML = ''; cur = document.createElement('span'); b.appendChild(cur); b.scrollTop = 0;
      },
      wait: function (t) { if (cur) cur.innerHTML = '<span class="n">' + esc(t) + '</span>'; b.scrollTop = b.scrollHeight; },
      result: function (r, extra) {
        if (!cur) this.restart('main.py');
        var h = '';
        if (r) { if (r.out) h += '<span class="o">' + esc(r.out) + '</span>'; if (r.err) h += '<span class="e">' + esc(r.err.replace(/\n?$/, '\n')) + '</span>'; }
        if (extra) h += '<span class="e">' + esc(extra) + '\n</span>';
        cur.innerHTML = h || '<span class="n">(программа ничего не вывела)</span>'; cur = null;
        b.scrollTop = b.scrollHeight;
      }
    };
  }

  /* ---------- Pyodide ---------- */
  var HARNESS = [
    'import sys, io, json, traceback',
    'class _Stop(Exception):',
    '    pass',
    'def _bad_input(*a):',
    '    raise RuntimeError("input() в этой работе не используется")',
    'def _guard(fn, out, limit=200000):',
    '    cnt = [0]',
    '    def tr(frame, event, arg):',
    '        if event == "line":',
    '            cnt[0] += 1',
    '            if cnt[0] > limit:',
    '                raise _Stop()',
    '        return tr',
    '    old = sys.stdout',
    '    sys.stdout = out',
    '    sys.settrace(tr)',
    '    try:',
    '        return (True, fn())',
    '    except _Stop:',
    '        return (False, "STOP")',
    '    except BaseException as e:',
    '        return (False, e)',
    '    finally:',
    '        sys.settrace(None)',
    '        sys.stdout = old',
    'STOPMSG = "Программа остановлена: слишком много шагов.\\nПроверьте базовый случай и то, что данные уменьшаются."',
    'def _fmt(e, fname):',
    '    tb = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == fname]',
    '    s = "".join(traceback.format_exception_only(type(e), e))',
    '    if tb:',
    '        s = "Traceback (most recent call last):\\n" + "".join(traceback.StackSummary.from_list(tb).format()) + s',
    '    return s',
    'def run(src, fname="main.py"):',
    '    import linecache',
    '    linecache.cache[fname] = (len(src), None, [l + "\\n" for l in src.split("\\n")], fname)',
    '    out = io.StringIO()',
    '    try:',
    '        code = compile(src, fname, "exec")',
    '    except SyntaxError as e:',
    '        return json.dumps({"out": "", "err": "".join(traceback.format_exception_only(type(e), e))}, ensure_ascii=False)',
    '    g = {"__name__": "__main__", "input": _bad_input}',
    '    ok, r = _guard(lambda: exec(code, g), out)',
    '    err = "" if ok else (STOPMSG if r == "STOP" else _fmt(r, fname))',
    '    return json.dumps({"out": out.getvalue(), "err": err}, ensure_ascii=False)'
  ].join('\n');
  var CDNS = ['https://cdn.jsdelivr.net/pyodide/v0.26.4/full/', 'https://cdn.jsdelivr.net/npm/pyodide@0.26.4/', 'https://unpkg.com/pyodide@0.26.4/'];
  var py = null, wait = [], state = 'idle', errs = [];
  function sources() { var a = []; if (/^https?:/.test(location.protocol)) { try { a.push(new URL('pyodide/', location.href).href); } catch (e) {} } return a.concat(CDNS); }
  function fail() { state = 'fail'; var w = wait; wait = []; w.forEach(function (f) { f(null); }); }
  function loadFrom(list, i) {
    if (i >= list.length) { fail(); return; }
    var base = list[i], done = false, s = document.createElement('script');
    function next(why) { if (done) return; done = true; clearTimeout(t); errs.push(base.split('/')[2] + ': ' + why); try { s.remove(); } catch (e) {} loadFrom(list, i + 1); }
    var t = setTimeout(function () { next('нет ответа'); }, 45000);
    s.src = base + 'pyodide.js';
    s.onload = function () {
      if (typeof window.loadPyodide !== 'function') { next('скрипт'); return; }
      window.loadPyodide({ indexURL: base }).then(function (p) {
        if (done) return; done = true; clearTimeout(t);
        try { p.runPython(HARNESS); } catch (e) { errs.push('harness: ' + e.message); fail(); return; }
        py = p; state = 'ready'; var w = wait; wait = []; w.forEach(function (f) { f(p); });
      }).catch(function (e) { next(String(e && e.message || e).slice(0, 60)); });
    };
    s.onerror = function () { next('недоступен'); };
    document.head.appendChild(s);
  }
  function start() { if (state === 'loading' || state === 'ready') return; state = 'loading'; errs = []; loadFrom(sources(), 0); }
  function when(f) { if (py) { f(py); return; } if (state === 'fail') { f(null); return; } wait.push(f); start(); }
  function run(src, fname) { return new Promise(function (res) { when(function (p) { if (!p) return res(null); res(JSON.parse(p.globals.get('run')(src, fname || 'main.py'))); }); }); }
  /* запуск функции на наборе тестов: строки print(...) основной программы отбрасываются */
  function testRun(src, fname, tests) {
    var lines = src.split('\n').filter(function (l) { return !/^print\(/.test(l); });
    var prog = lines.join('\n') + '\n__T = ' + tests + '\nprint("@@" + repr([' + fname + '(__x) for __x in __T]))\n';
    return run(prog).then(function (r) {
      if (!r) return null;
      var m = String(r.out || '').split('\n').filter(function (l) { return l.indexOf('@@') === 0; }).pop();
      return { got: m ? m.slice(2) : null, err: r.err };
    });
  }
  /* тело функции fname: строки после «def fname(» с отступом */
  function bodyOf(src, fname) {
    var L = src.split('\n'), i = -1;
    for (var k = 0; k < L.length; k++) if (fname ? new RegExp('^def\\s+' + fname + '\\s*\\(').test(L[k]) : /^def\s/.test(L[k])) { i = k; break; }
    if (i < 0) return '';
    var out = []; for (var j = i + 1; j < L.length; j++) { if (L[j].trim() && !/^\s/.test(L[j])) break; out.push(L[j]); }
    return out.join('\n');
  }
  function selfCalls(src, fname) { return (bodyOf(src, fname).match(new RegExp('\\b' + fname + '\\s*\\(', 'g')) || []).length >= 1; }
  function hasLoop(src, fname) { return /^\s+(for|while)\b/m.test(bodyOf(src, fname)); }
  /* проверка «пробой»: программа без строк вызова + дополнительный код, печатающий строки @@… */
  function probeRun(src, pr) {
    var strip = new RegExp(pr.strip || '^(print\\()');
    var prog = src.split('\n').filter(function (l) { return !strip.test(l); }).join('\n') + '\n' + pr.extra + '\n';
    return run(prog).then(function (r) {
      if (!r) return null;
      var lines = String(r.out || '').split('\n').filter(function (l) { return l.indexOf('@@') === 0; }).map(function (l) { return l.slice(2); });
      return { lines: lines, got: lines.join('\n'), err: r.err, ok: lines.length === pr.exp.length && lines.every(function (l, i) { return l === pr.exp[i]; }) };
    });
  }
  function nline(v) { return String(v || '').replace(/#.*$/, '').replace(/'/g, '"').replace(/\s+/g, ''); }

  CMU.py = { hl: hl, view: view, editor: editor, shell: shell, start: start, run: run, testRun: testRun, state: function () { return state; }, errors: function () { return errs.slice(); } };

  /* ---------- общий каркас задания с кодом ---------- */
  function explain(r, src, bare) {
    if (!r) return 'Python не загрузился (нет связи). Работу всё равно можно сдать — она проверится по коду.';
    var x = ''; if (bare) return x;
    if (src.indexOf('___') >= 0) x = 'В коде остался пропуск ___ — замените его.';
    else if (r.err && r.err.indexOf('RecursionError') >= 0) x = 'Бесконечная рекурсия: проверьте базовый случай и то, что данные уменьшаются (s[1:], nums[1:]).';
    return x;
  }
  /* F5 и Ctrl+F5 — запуск кода видимого задания (как в IDLE), а не перезагрузка страницы */
  var RUNS = [];
  function regRun(el, go) {
    RUNS.push({ el: el, go: go });
    if (RUNS.length > 1) return;
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'F5' || e.defaultPrevented) return;
      var vis = RUNS.filter(function (x) { return x.el.isConnected && x.el.offsetParent !== null; });
      if (!vis.length) return;
      e.preventDefault(); vis[0].go();
    });
  }
  function home(t) { return !!(t.bare && window.CMU_CONFIG && CMU_CONFIG.REMOTE_LESSON); }
  function runLabel(t) { return t.bare ? '▶ Запустить (Ctrl + F5)' : '▶ Запустить (F5)'; }
  /* окно с кодом + окно Shell + кнопки; getSrc — откуда брать код при запуске */
  function codeShell(t, w, ctx, mainEl, getSrc, onSaved) {
    var file = ctx.pick(t.file) || ((ctx.pick(t.fn) || 'main') + '.py'), sh = shell(), left = t._side, wrap = ctx.el('div', 'pyw' + (left ? ' one' : ''));
    wrap.appendChild(mainEl); if (left) left.appendChild(sh.el); else wrap.appendChild(sh.el); w.appendChild(wrap);
    function go() {
      var src = getSrc(); if (onSaved) onSaved();
      sh.restart(file);
      if (CMU.py.state() !== 'ready') sh.wait('Подготовка Python… первый раз 5–15 секунд');
      return run(src, USER_DIR + file).then(function (r) { sh.result(r, explain(r, src, t.bare)); return r; });
    }
    var ctl = ctx.el('div', 'pyctl'), rb = ctx.el('button', 'pill', runLabel(t)); rb.type = 'button'; rb.onclick = go; ctl.appendChild(rb); regRun(w, go);
    if (ctx.pick(t.model)) { /* образец — во всплывающем окне по центру */
      var mb = ctx.el('button', 'pill gh', 'Показать образец'); mb.type = 'button'; ctl.appendChild(mb);
      mb.onclick = function () { modal('Образец', view(ctx.pick(t.model), ctx.pick(t.modelFile) || 'образец.py')); };
    }
    var hint = null;
    if (t.hint) {
      var hb = ctx.el('button', 'pill gh' + (t.hintOop ? ' oopOnly' : ''), 'Подсказка'); hb.type = 'button'; ctl.appendChild(hb);
      hint = ctx.el('div', 'pyhint', ctx.pick(t.hint)); hb.onclick = function () { hint.classList.toggle('on'); };
      if (t.hintOop) hb.classList.toggle('hidden', !ctx.oop());
    }
    if (t.out != null) ctl.appendChild(ctx.el('span', 'note', 'Вывод при запуске должен быть: <code>' + esc(ctx.pick(t.out)) + '</code>'));
    w.appendChild(ctl); if (hint) w.appendChild(hint);
    var res = ctx.el('div', 'pyres'); w.appendChild(res);
    return { run: go, res: res, file: file };
  }
  /* левая колонка задания: рисунок графа, образец, код «уже есть в программе» */
  function modelSide(t, ctx, w) {
    var g = ctx.pick(t.graph), pv = ctx.pick(t.prefixShow) === false ? null : ctx.pick(t.prefix);
    if (!g && !pv) return;
    var s = ctx.side ? ctx.side() : w; if (ctx.side) { s.classList.add('pyside'); t._side = s; }
    if (g) { var gd = ctx.el('div', 'pygraph', CMU.graph(g, [], ctx.pick(t.cap))); s.appendChild(gd); }
    if (pv) s.appendChild(view(pv, ctx.pick(t.prefixFile) || 'уже есть в программе.py'));
  }
  function sideWanted(t, pick) { return !!(t.codeLeft || pick(t.graph) || (pick(t.prefix) && pick(t.prefixShow) !== false)); }
  /* всплывающее окно по центру экрана (образец) */
  function modal(title, content) {
    var ov = document.createElement('div'); ov.className = 'pymodal';
    var box = document.createElement('div'); box.className = 'pmbox';
    box.innerHTML = '<div class="pmhd"><b>' + esc(title) + '</b><button type="button" class="pmx" title="Закрыть (Esc)">✕</button></div>';
    box.appendChild(content); ov.appendChild(box); document.body.appendChild(ov);
    function close() { ov.remove(); document.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Escape') close(); }
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    box.querySelector('.pmx').onclick = close; document.addEventListener('keydown', key);
  }
  function why(ok, txt) { return '<span class="res ' + (ok ? 'y' : 'n') + '">' + (ok ? '✓' : '✗') + '</span> <span class="stmsg">' + esc(txt) + '</span>'; }

  /* ---- 1) пропуски ___ в коде: проверка строк по тексту ----
     checks: [{line, pre, acc:[...], pts, t}] — строка line (с 0) после нормализации должна начинаться с pre и далее совпасть с одним из acc */
  var sideIfModel = sideWanted;
  T.pyblank = {
    py: true, ownHint: true, wantsSide: sideIfModel,
    render: function (t, w, ctx) {
      w.classList.add('py'); modelSide(t, ctx, w);
      var ed = editor(ctx.pick(t.code).join('\n'), (ctx.pick(t.file) || (ctx.pick(t.fn) || 'main') + '.py'), { onRun: function () { inst.cs.run(); } });
      var inst = { ed: ed };
      inst.cs = codeShell(t, w, ctx, ed.el, ed.get, ed.saved);
      inst.empty = function () { return ed.get().indexOf('___') >= 0; };
      inst.lock = function () { ed.lock(); };
      return inst;
    },
    solve: function (t, inst, ctx) { inst.ed.set(ctx.pick(t.sol).join('\n')); },
    grade: function (t, inst, ctx) {
      if (t.rx) return gradeRx(t, inst, ctx);
      var src = inst.ed.get(), lines = src.split('\n'), checks = ctx.pick(t.checks), p = 0, crit = [], marks = [];
      checks.forEach(function (c) {
        var ln = nline(lines[c.line]), ok = false;
        var pre = nline(c.pre || '');
        if (ln.indexOf(pre) === 0) { var rest = ln.slice(pre.length); ok = c.acc.some(function (a) { return nline(a) === rest; }); }
        var cp = c.pts == null ? 1 : c.pts; if (ok) p += cp; marks.push(ok);
        crit.push({ t: c.t || ('Строка ' + (c.line + 1)), ok: ok ? cp : 0 });
      });
      inst.cs.res.innerHTML = why(p === (t.pts || 1), p === (t.pts || 1) ? 'верно' : 'есть ошибки в пропусках');
      var ttl = ctx.pick(t.title) || ctx.pick(t.fn) || 'код';
      return { pts: p, answer: ttl + ': ' + marks.map(function (m) { return m ? '✓' : '✗'; }).join(''), code: { title: ttl, code: src, got: marks.filter(Boolean).length + ' из ' + marks.length + ' пропусков' }, crit: crit };
    }
  };

  /* пропуски, проверяемые регулярными выражениями по всему коду + запуск программы (последняя строка вывода) */
  function gradeRx(t, inst, ctx) {
    var src = inst.ed.get(), rx = ctx.pick(t.rx), expOut = ctx.pick(t.runOut);
    var rxOk = src.indexOf('___') < 0 && rx.every(function (alts) { return alts.some(function (re) { return new RegExp(re).test(src); }); });
    var ttl = ctx.pick(t.title) || 'код';
    return run(src).then(function (r) {
      var got, outOk;
      if (!r) { outOk = rxOk; got = '(Python недоступен — проверено по коду)'; }
      else { var L = String(r.out || '').split('\n').filter(function (l) { return l.trim(); }); var last = L.length ? L[L.length - 1].trim() : '';
        got = r.err ? 'ошибка ' + (r.err.match(/(\w+Error)/) || ['', ''])[1] : (last || 'ничего не выведено'); outOk = src.indexOf('___') < 0 && !r.err && last === expOut; }
      var p = (outOk ? 1 : 0) + (rxOk ? 1 : 0);
      inst.cs.res.innerHTML = why(p === 2, (outOk ? '✓' : '✗') + ' маршрут · ' + (rxOk ? '✓' : '✗') + ' пропуски · вывод: ' + got);
      var blanks = ctx.pick(t.code).map(function (l, i) { return l.indexOf('___') >= 0 ? (src.split('\n')[i] || '').trim() : null; }).filter(function (x) { return x !== null; }).join(' ; ');
      return { pts: p, answer: ttl + ': ' + blanks, code: { title: ttl, code: src, got: got }, crit: [{ t: ttl + ': ' + (t.runT || 'Программа выводит верный результат'), ok: outOk ? 1 : 0 }, { t: ttl + ': Пропуски заполнены верно', ok: rxOk ? 1 : 0 }] };
    });
  }
  /* ---- 2) написать функцию: проверка тестами в Python (без Python — по признакам кода) ----
     fn, tests, exp, rec: true (рекурсия, без цикла) | false (цикл, без рекурсии), noLen, stat(src) — запасная проверка,
     flat/fexp/flatPts — частичный балл, если работает только на простых данных */
  T.pyfunc = {
    py: true, ownHint: true, wantsSide: sideIfModel,
    render: function (t, w, ctx) {
      w.classList.add('py'); modelSide(t, ctx, w);
      var ed = editor(ctx.pick(t.code).join('\n'), (ctx.pick(t.file) || ctx.pick(t.fn) + '.py'), { onRun: function () { inst.cs.run(); } });
      var inst = { ed: ed, start: ctx.pick(t.code).join('\n') }, pre = ctx.pick(t.prefix);
      inst.cs = codeShell(t, w, ctx, ed.el, function () { return (pre ? pre.join('\n') + '\n' : '') + ed.get(); }, ed.saved);
      inst.empty = function () { return ed.get() === inst.start; };
      inst.lock = function () { ed.lock(); };
      return inst;
    },
    solve: function (t, inst, ctx) { inst.ed.set(ctx.pick(t.sol).join('\n')); },
    grade: function (t, inst, ctx) {
      var own = inst.ed.get(), pre = ctx.pick(t.prefix), src = (pre ? pre.join('\n') + '\n' : '') + own, fn = ctx.pick(t.fn), tests = ctx.pick(t.tests), exp = ctx.pick(t.exp), max = t.pts || 1;
      var rec = selfCalls(own, fn), loop = hasLoop(own, fn), shapeOk = t.rec === false ? (loop && !rec) : t.rec === 'self' ? rec : (t.rec ? (rec && !loop) : true);
      var bad = ctx.pick(t.noLen) && /\blen\s*\(/.test(bodyOf(own, fn));
      var need = (ctx.pick(t.need) || []).filter(function (n) { return !new RegExp(n.re).test(bodyOf(own, fn)); })[0];
      if (need) shapeOk = false;
      var pr = ctx.pick(t.probe);
      var jobs = pr ? [probeRun(src, pr).then(function (r) { return r && { got: r.ok ? exp : r.got, err: r.err }; })] : [testRun(src, fn, tests)];
      if (pr) exp = exp || 'ok';
      if (t.flat) jobs.push(testRun(src, fn, ctx.pick(t.flat)));
      return Promise.all(jobs).then(function (r) {
        var full, flat = false, msg;
        if (!r[0]) { var st0 = t.stat ? t.stat(own) : true; full = shapeOk && !bad && st0; msg = 'проверено по коду (Python недоступен)'; if (t.flat && !full) flat = rec; }
        else {
          var pass = r[0].got === exp; full = pass && shapeOk && !bad;
          if (t.flat && !full) flat = !!(r[1] && r[1].got === ctx.pick(t.fexp) && rec);
          msg = full ? 'все тесты пройдены' : !pass ? (flat ? 'работает только на простых данных' : r[0].err ? (/NameError/.test(r[0].err) ? 'NameError — проверьте имя функции в рекурсивном вызове' : /RecursionError|остановлена/.test(r[0].err) ? 'бесконечная рекурсия — данные не уменьшаются' : /TypeError/.test(r[0].err) ? 'TypeError — нет return (функция вернула None)?' : 'ошибка при запуске') : 'неверный результат на тестах (проверьте пустые данные)')
            : bad ? 'использована функция len' : need ? need.why : (t.rec === false ? 'нужен цикл, а не рекурсия' : 'функция не вызывает сама себя (или есть цикл)');
        }
        var p = full ? max : (flat ? (t.flatPts || 0) : 0);
        inst.cs.res.innerHTML = why(full, msg);
        return { pts: p, answer: fn + ': ' + (full ? 'верно' : msg), code: { title: ctx.pick(t.title) || fn, code: own, got: msg }, crit: [{ t: (ctx.pick(t.title) || fn) + ' (' + max + ' б.)', ok: p }] };
      });
    }
  };

  /* ---- 3) собрать функцию из строк (одна строка лишняя) ----
     lines — верный порядок, dis — лишняя строка, order — порядок в «куче» (индекс lines.length = лишняя), call, fn, tests, exp;
     весь балл — функция проходит тесты; 1 балл — верны первые base строк */
  T.parsons = {
    py: true, ownHint: true, wantsSide: sideWanted,
    render: function (t, w, ctx) {
      w.classList.add('py');
      var lines = ctx.pick(t.lines), dis = ctx.pick(t.dis), order = ctx.pick(t.order), call = ctx.pick(t.call), fn = ctx.pick(t.fn);
      var POOL = order.map(function (i) { return i < lines.length ? lines[i] : dis; }), inst = { picked: [], POOL: POOL };
      modelSide(t, ctx, w);
      var grid = ctx.el('div', 'parsons'), left = ctx.el('div', 'pcol'), right = ctx.el('div', 'pcol');
      left.innerHTML = '<div class="lbl">Строки</div>'; var pool = ctx.el('div', 'pool'); left.appendChild(pool);
      right.innerHTML = '<div class="lbl">' + (t.prog ? 'Ваша программа' : 'Ваша функция') + '</div>';
      var holder = ctx.el('div', ''); holder.style.cssText = 'flex:1;min-height:0;display:flex;flex-direction:column'; right.appendChild(holder);
      var noRun = t.noRun || home(t), sh = shell(); if (noRun) {} else if (t._side) t._side.appendChild(sh.el); else { sh.el.style.flex = '0 0 130px'; sh.el.style.marginTop = '6px'; right.appendChild(sh.el); } pool.style.flex = '1 1 0';
      grid.style.setProperty('--plines', lines.length + [].concat(call).filter(String).length + 1);
      grid.appendChild(left); grid.appendChild(right); w.appendChild(grid);
      var pre = ctx.pick(t.prefix);
      function src() { return (pre ? pre.join('\n') + '\n' : '') + inst.picked.map(function (i) { return POOL[i]; }).join('\n') + '\n\n' + [].concat(call).join('\n'); }
      function draw() {
        pool.innerHTML = '';
        POOL.forEach(function (l, i) {
          if (inst.picked.indexOf(i) >= 0) return;
          var b = ctx.el('button', 'pl', hl(l)); b.type = 'button';
          b.onclick = function () { if (inst.locked) return; inst.picked.push(i); draw(); };
          pool.appendChild(b);
        });
        holder.innerHTML = ''; var body = inst.picked.map(function (i) { return POOL[i]; }).concat(['', ].concat([].concat(call))); var v = view(inst.picked.length ? body : ['# нажимайте строки по порядку'], ctx.pick(t.file) || fn + '.py'); v.style.flex = '1'; holder.appendChild(v);
      }
      draw(); inst.draw = draw;
      var ctl = ctx.el('div', 'pyctl'), ub = ctx.el('button', 'pill gh', '↶ Убрать последнюю'), rb = ctx.el('button', 'pill', runLabel(t)); ub.type = rb.type = 'button';
      ub.onclick = function () { if (!inst.locked) { inst.picked.pop(); draw(); } };
      rb.onclick = function () { var s = src(); sh.restart(fn + '.py'); if (CMU.py.state() !== 'ready') sh.wait('Подготовка Python… первый раз 5–15 секунд'); run(s, USER_DIR + fn + '.py').then(function (r) { sh.result(r, explain(r, s, t.bare)); }); };
      ctl.appendChild(ub); if (!noRun) { ctl.appendChild(rb); regRun(w, rb.onclick); }
      if (t.out != null) ctl.appendChild(ctx.el('span', 'note', 'Должно быть: <code>' + esc(ctx.pick(t.out)) + '</code>'));
      if (!t._side) { ctl.style.marginTop = 'auto'; left.appendChild(ctl); } else w.appendChild(ctl);
      if (t.hint) { var hb = ctx.el('button', 'pill gh' + (t.hintOop ? ' oopOnly' : ''), 'Подсказка'), hn = ctx.el('div', 'pyhint', ctx.pick(t.hint)); hb.type = 'button'; hb.onclick = function () { hn.classList.toggle('on'); }; if (t.hintOop) hb.classList.toggle('hidden', !ctx.oop()); ctl.appendChild(hb); w.appendChild(hn); }
      inst.res = ctx.el('div', 'pyres'); w.appendChild(inst.res);
      inst.src = src;
      inst.empty = function () { return inst.picked.length < lines.length; };
      inst.lock = function () { inst.locked = true; ub.disabled = true; };
      return inst;
    },
    solve: function (t, inst, ctx) { var lines = ctx.pick(t.lines); inst.picked = lines.map(function (l) { return inst.POOL.indexOf(l); }); inst.draw(); },
    grade: function (t, inst, ctx) {
      var lines = ctx.pick(t.lines), s = inst.src(), base = t.base || 3, max = t.pts || 2;
      var got = inst.picked.map(function (i) { return inst.POOL[i]; });
      var baseOk = got.slice(0, base).join('\n') === lines.slice(0, base).join('\n');
      var pr = ctx.pick(t.probe), job = t.noPy ? Promise.resolve(null) : pr ? probeRun(s, pr) : testRun(s, ctx.pick(t.fn), ctx.pick(t.tests));
      return job.then(function (r) {
        var pass = r ? (pr ? r.ok : r.got === ctx.pick(t.exp)) : got.join('\n') === lines.join('\n');
        var p = pass ? max : (baseOk ? 1 : 0), msg = pass ? 'собрано верно' : (baseOk ? (t.prog ? 'верно только начало программы — 1 б.' : 'верен только базовый случай — 1 б.') : (t.prog ? 'программа работает неверно' : 'функция не работает'));
        inst.res.innerHTML = why(pass, msg);
        return { pts: p, answer: 'сборка: ' + msg, code: { title: ctx.pick(t.fn) + ' (сборка)', code: s, got: msg }, crit: [{ t: t.prog ? 'Программа собрана и сортирует список (' + max + ' б.) / верно начало (1 б.)' : 'Функция собрана и проходит тесты (' + max + ' б.) / верен базовый случай (1 б.)', ok: p }] };
      });
    }
  };

  /* ---- 4) поля-пропуски прямо в строках кода: ⟦1⟧, ⟦2⟧ … ----
     acc: [[варианты для ⟦1⟧], [для ⟦2⟧]]; весь балл — проходит тесты (или все поля верны без Python); 1 балл — верно хотя бы одно поле */
  T.pygaps = {
    py: true, ownHint: true, wantsSide: sideWanted,
    render: function (t, w, ctx) {
      w.classList.add('py');
      var code = ctx.pick(t.code), fn = ctx.pick(t.fn), file = ctx.pick(t.file) || fn + '.py', inst = {};
      if (!t.codeLeft) modelSide(t, ctx, w);
      var win = frame(etitle(file), EMENU), b = document.createElement('div'); b.className = 'ebody';
      b.classList.add('rows'); b.style.gridTemplateRows = 'repeat(' + code.length + ', auto) 1fr';
      var atHome = home(t), gb = b;
      b.innerHTML = code.map(function (l, i) { return '<div class="gn">' + (i + 1) + '</div><div class="ln">' + (l.split(/(⟦\d⟧)/).map(function (part) { var m = part.match(/^⟦(\d)⟧$/); return m ? (atHome ? '<span class="gapph">[ ' + m[1] + ' ]</span>' : '<input class="gap" data-g="' + m[1] + '" autocomplete="off" spellcheck="false" placeholder="?">') : hl(part); }).join('') || ' ') + '</div>'; }).join('') + '<div class="gn gf"></div><div class="ln gf"></div>';
      if (atHome) {
        var nG = (code.join('\n').match(/⟦\d⟧/g) || []).length; gb = ctx.el('div', 'gapbox');
        for (var gi = 1; gi <= nG; gi++) gb.insertAdjacentHTML('beforeend', '<label class="gaprow"><span>Пропуск [ ' + gi + ' ]</span><input class="gap gapin" data-g="' + gi + '" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ответ"></label>');
      }
      win.appendChild(b); var sb = document.createElement('div'); sb.className = 'sb'; sb.innerHTML = '<span>Ln: 1</span><span>Col: 0</span>'; win.appendChild(sb);
      b.addEventListener('input', function (e) { if (e.target.classList.contains('gap')) e.target.style.width = Math.max(4, e.target.value.length + 2) + 'ch'; });
      inst.gaps = function () { return Array.prototype.slice.call(gb.querySelectorAll('.gap')); };
      var pre = ctx.pick(t.prefix);
      inst.src = function () { return (pre ? pre.join('\n') + '\n' : '') + code.map(function (l) { return l.replace(/⟦(\d)⟧/g, function (_, k) { var v = gb.querySelector('.gap[data-g="' + k + '"]'); return v && v.value.trim() ? v.value.trim() : '___'; }); }).join('\n'); };
      /* codeLeft — длинный код: редактор с пропусками на всю высоту слева, справа — «уже есть в программе» и Shell */
      if (t.codeLeft && ctx.side && !(t.perGap && !t.runnable)) {
        var sd = ctx.side(); sd.classList.add('pyside'); sd.appendChild(win);
        var pvw = pre ? view(pre, ctx.pick(t.prefixFile) || 'уже есть в программе.py') : ctx.el('div');
        if (t.noRun) { inst.cs = { res: ctx.el('div', 'pyres') }; w.appendChild(inst.cs.res); }
        else {
          inst.cs = codeShell({ file: t.file, fn: t.fn, hint: t.hint, model: t.model }, w, ctx, pvw, inst.src);
          var pw = w.querySelector('.pyw'); if (pw) { if (pre) pw.classList.add('stack'); else { pvw.remove(); pw.classList.add('one'); } }
        }
      } else if (atHome) { var oneH = ctx.el('div', 'pyw one'); oneH.appendChild(win); w.appendChild(oneH); w.appendChild(gb); inst.cs = { res: ctx.el('div', 'pyres') }; w.appendChild(inst.cs.res); }
      else if (t.perGap && !t.runnable) { var one = ctx.el('div', 'pyw one'); one.appendChild(win); w.appendChild(one); inst.cs = { res: ctx.el('div', 'pyres') }; w.appendChild(inst.cs.res); }
      else inst.cs = codeShell(t, w, ctx, win, inst.src);
      inst.empty = function () { return inst.gaps().some(function (g) { return !g.value.trim(); }); };
      inst.lock = function () { inst.gaps().forEach(function (g) { g.disabled = true; if (!atHome) g.style.width = Math.max(4, g.value.length + 2) + 'ch'; }); };
      return inst;
    },
    solve: function (t, inst, ctx) { var acc = ctx.pick(t.acc); inst.gaps().forEach(function (g) { g.value = acc[+g.dataset.g - 1][0]; if (!g.classList.contains('gapin')) g.style.width = Math.max(4, g.value.length + 2) + 'ch'; }); },
    grade: function (t, inst, ctx) {
      var acc = ctx.pick(t.acc), max = t.pts || 2, s = inst.src();
      /* alt — другие верные наборы ответов (напр. сортировка в обратную сторону); засчитывается набор с наибольшим числом совпадений */
      function match(set) { return set.map(function (a, k) { var v = inst.gaps().filter(function (g) { return g.dataset.g === String(k + 1); })[0]; return a.some(function (x) { return nline(v.value) === nline(x) || nline(v.value).replace(/"/g, '') === nline(x).replace(/"/g, ''); }); }); }
      var gm = [acc].concat(ctx.pick(t.alt) || []).map(match).reduce(function (b, c) { return c.filter(Boolean).length > b.filter(Boolean).length ? c : b; });
      inst.gaps().forEach(function (g) { g.classList.add(gm[+g.dataset.g - 1] ? 'good' : 'bad'); });
      if (t.perGap) { /* каждое поле — 1 балл, без запуска */
        var pg = gm.filter(Boolean).length; inst.cs.res.innerHTML = why(pg === gm.length, pg + ' из ' + gm.length + ' верно');
        return { pts: pg, answer: 'поля: ' + inst.gaps().map(function (g) { return g.value.trim() || '—'; }).join(' / '), code: { title: ctx.pick(t.title) || 'пропуски', code: s, got: pg + ' из ' + gm.length }, crit: gm.map(function (ok, k) { return { t: (ctx.pick(t.gapNames) || [])[k] || ('Поле ' + (k + 1)), ok: ok ? 1 : 0 }; }) };
      }
      var pr = ctx.pick(t.probe), job = pr ? probeRun(s, pr) : testRun(s, ctx.pick(t.fn), ctx.pick(t.tests));
      return job.then(function (r) {
        var pass = r ? (pr ? r.ok : r.got === ctx.pick(t.exp)) : gm.every(Boolean);
        var p = pass ? max : (gm.some(Boolean) ? 1 : 0), msg = pass ? 'все тесты пройдены' : (p ? 'верен один пропуск — 1 б.' : 'неверно');
        inst.cs.res.innerHTML = why(pass, msg);
        return { pts: p, answer: 'пропуски: ' + inst.gaps().map(function (g) { return g.value.trim() || '—'; }).join(' / '), code: { title: ctx.pick(t.fn) + ' (пропуски)', code: s, got: msg }, crit: [{ t: 'Пропуски (' + max + ' б.)', ok: p }] };
      });
    }
  };

  /* ---- песочница: редактор + Shell без оценки (в левой колонке этапа) ---- */
  T.pyplay = {
    static: true, py: true,
    render: function (t, w, ctx) {
      w.classList.add('pyplay');
      var file = ctx.pick(t.file) || 'main.py', sh = shell();
      var ed = editor(ctx.pick(t.code).join('\n'), file, { onRun: go });
      function go() { ed.saved(); sh.restart(file); if (CMU.py.state() !== 'ready') sh.wait('Подготовка Python… первый раз 5–15 секунд'); run(ed.get(), USER_DIR + file).then(function (r) { sh.result(r, explain(r, ed.get())); }); }
      var b = ctx.el('div', 'pyw stack'); b.appendChild(ed.el); b.appendChild(sh.el); w.appendChild(b);
      var ctl = ctx.el('div', 'pyctl'), rb = ctx.el('button', 'pill', '▶ Запустить (F5)'); rb.type = 'button'; rb.onclick = go; ctl.appendChild(rb); w.appendChild(ctl);
      return {};
    }
  };
  /* ---- 5) трассировка: таблица вызовов, что вернёт каждый ----
     rows: [[вызов, s[0], ответ]]; балл за каждую верную строку */
  function normTr(v) { v = String(v || '').trim(); if (v === '""' || v === "''" || /^пуст/i.test(v)) return ''; if (v === '') return null; return v.replace(/^["']|["']$/g, ''); }
  T.trace = {
    wantsSide: function (t, pick) { return Array.isArray(pick(t.code)); },
    render: function (t, w, ctx) {
      var rows = ctx.pick(t.rows), head = t.head || ['Вызов', 's[0]', 'Что вернёт'];
      if (t.code && ctx.side) { var s = ctx.side(); s.appendChild(view(ctx.pick(t.code), ctx.pick(t.file) || 'main.py')); }
      var tb = ctx.el('table', 'trt', '<thead><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td class="mono">' + esc(r[1]) + '</td><td><input autocomplete="off" spellcheck="false"></td></tr>'; }).join('') + '</tbody>');
      w.appendChild(tb);
      if (t.note) w.appendChild(ctx.el('div', 'stmsg', t.note));
      var ins = Array.prototype.slice.call(tb.querySelectorAll('input'));
      return { ins: ins, empty: function () { return ins.some(function (i) { return normTr(i.value) === null; }); }, lock: function () { ins.forEach(function (i) { i.readOnly = true; }); } };
    },
    solve: function (t, inst, ctx) { ctx.pick(t.rows).forEach(function (r, i) { inst.ins[i].value = r[2] === '' ? '""' : r[2]; }); },
    grade: function (t, inst, ctx) {
      var rows = ctx.pick(t.rows), p = 0, crit = [];
      rows.forEach(function (r, i) {
        var v = normTr(inst.ins[i].value), ok = v !== null && v === r[2]; if (ok) p++;
        inst.ins[i].classList.add(ok ? 'right' : 'wrong');
        crit.push({ t: 'Трассировка: ' + r[0] + ' → "' + r[2] + '" (ответ: ' + (inst.ins[i].value || '—') + ')', ok: ok ? 1 : 0 });
      });
      return { pts: p, answer: 'таблица: ' + inst.ins.map(function (i) { return i.value || '—'; }).join(' / '), code: { title: 'Трассировка', code: rows.map(function (r, i) { return r[0] + ' → ' + (inst.ins[i].value || '—'); }).join('\n'), got: p + ' из ' + rows.length }, crit: crit };
    }
  };
})(CMU.types, CMU.util);
