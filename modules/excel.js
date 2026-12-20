/* «Цифровой маршрут урока» — задание «лист Excel» (8 класс). Нужен modules/excel_core.js (XL + XLGrid).
   type: 'xlsheet'
     file:  'Итоги тестов.xlsx'
     head:  ['Ученик', 'Тест 1', 'Тест 2', 'Тест 3', 'Сумма', ...] — заголовки столбцов A, B, C…
     rows:  [['Асель', 8, 7, 9], ...] — данные (имя + три теста); столбец E = СУММ(B:D) считается сам
     widths: ширины столбцов
     tasks: [{ col: 'F', fn: ['ЕСЛИ'], ans: function (t) {…}, sol: '=ЕСЛИ(E{r}>=15;"зачёт";"пересдача")', t: 'Задача 1 (ЕСЛИ)' }]
            ans получает [тест1, тест2, тест3, сумма]; за каждую задачу: верная формула во 2-й строке — 1 б., верный весь столбец — 1 б.
     star:  та же структура — бонус +1, если обе части верны
     probe: дополнительные наборы [т1, т2, т3] для проверки формулы во 2-й строке
     rtasks: задания «по строке» под таблицей (статистика по столбцам тестов B:D):
            [{ row: 'avg'|'max'|'min', label: 'Среднее', fn: ['СРЗНАЧ'], pts: 2|1, t, text, sol: '=СРЗНАЧ({c}2:{c}7)' }]
            строка листа = последняя строка данных + 1, 2, 3 (по порядку); pts 2: формула в B — 1 б., вся строка B:D — 1 б.; pts 1: вся строка B:D верна
     cstar: второе задание со ★ в одной ячейке под таблицей: { cell: 'B12', label, fn: ['ЕСЛИ','МИН'], ans: function (b) {…} (b — числа столбца B), sol, t, text } — бонус +1
     rprobe: наборы из 6 чисел для проверки формулы в столбце B (диапазон целиком, без чисел вручную) */
(function (T, U) {
  'use strict';
  var esc = U.esc;
  /* ---------- окно Excel (Microsoft 365, Windows 11) ---------- */
  var css = [
    '.xlwin{--xg:#217346;--xg2:#185c37;--xline:#e1e1e1;--xhd:#f3f3f3;background:#fff;border:1px solid #c7c7c7;border-radius:8px;overflow:hidden;box-shadow:0 10px 26px rgba(0,0,0,.16);display:flex;flex-direction:column;min-height:0;flex:1 1 auto;font-family:"Segoe UI Variable Text","Segoe UI",sans-serif;color:#262626}',
    /* заголовок */
    '.xlwin .xtb{display:flex;align-items:center;gap:10px;height:36px;background:var(--xg);color:#fff;font-size:12px;padding-left:10px;flex:none;user-select:none}',
    '.xlwin .xtb .ic{width:20px;height:20px;flex:none}',
    '.xlwin .xtb .as{white-space:nowrap;display:flex;align-items:center;gap:6px;opacity:.95}.xlwin .xtb .tg{width:30px;height:14px;border-radius:7px;border:1px solid rgba(255,255,255,.8);position:relative}.xlwin .xtb .tg::after{content:"";position:absolute;left:2px;top:2px;width:8px;height:8px;border-radius:50%;background:#fff}',
    '.xlwin .xtb .qa{display:flex;gap:12px;font-size:14px;opacity:.95}',
    '.xlwin .xtb .xtt{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:260px}',
    '.xlwin .xtb .srch{flex:1 1 120px;min-width:0;white-space:nowrap;overflow:hidden;max-width:420px;margin:0 auto;height:24px;border-radius:5px;background:rgba(255,255,255,.88);color:#555;display:flex;align-items:center;gap:6px;padding:0 10px;font-size:12px}',
    '.xlwin .xtb .av{width:24px;height:24px;border-radius:50%;background:#d6efe0;color:#185c37;display:grid;place-items:center;font-weight:700;font-size:11px}',
    '.xlwin .xtb .wc{display:flex;height:100%}.xlwin .xtb .wc span{width:44px;display:flex;align-items:center;justify-content:center;font-size:12px}',
    /* вкладки и лента */
    '.xlwin .xtabs{display:flex;align-items:center;gap:2px;background:#f3f3f3;font-size:13px;padding:2px 8px 0;flex:none;user-select:none;height:30px}',
    '.xlwin .xtabs span{padding:4px 9px;border-radius:4px 4px 0 0;color:#424242;white-space:nowrap}.xlwin .xtabs span.on{color:var(--xg);font-weight:600;box-shadow:inset 0 -3px 0 var(--xg)}',
    '.xlwin .xtabs .sp{flex:1;padding:0}.xlwin .xtabs .cm{border:1px solid #c8c8c8;border-radius:4px;padding:2px 10px;background:#fff}.xlwin .xtabs .sh{background:var(--xg);color:#fff;border-radius:4px;padding:3px 12px}',
    '.xlwin .xrib{display:flex;align-items:stretch;background:#f3f3f3;padding:0 6px 6px;flex:none;user-select:none;overflow:hidden;height:102px}',
    '.xlwin .xrib .in{display:flex;background:#fff;border-radius:8px;box-shadow:0 1px 2px rgba(0,0,0,.12);padding:4px 4px 0;flex:1;min-width:0;overflow:hidden}',
    '.xlwin .grp{display:flex;flex-direction:column;padding:0 8px;border-right:1px solid #e3e3e3;flex:none;min-width:max-content}',
    '.xlwin .grp .l{overflow:hidden;text-overflow:ellipsis}',
    '.xlwin .xtabs{overflow:hidden}.xlwin .xtabs span{flex:none}',
    '.xlwin .xtb{overflow:hidden}.xlwin .xtb>*{flex-shrink:0}.xlwin .xtb .xtt{flex-shrink:1;min-width:60px}.xlwin .xtb .srch{flex-shrink:1}',
    '.xlwin .xst{overflow:hidden;white-space:nowrap}.xlwin .xst>*{flex-shrink:0}.xlwin .xst .sp{flex-shrink:1}',
    '.xlwin .grp .b{flex:1;display:flex;gap:6px;align-items:flex-start}',
    '.xlwin .grp .l{font-size:11px;color:#616161;text-align:center;padding:2px 0 3px;white-space:nowrap}',
    '.xlwin .big{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11.5px;width:64px;text-align:center;line-height:1.15;color:#333;flex:none}.xlwin .big svg{width:30px;height:30px;flex:none}',
    '.xlwin .col{display:flex;flex-direction:column;gap:2px;font-size:11.5px;color:#333}',
    '.xlwin .row{display:flex;align-items:center;gap:3px;height:22px;font-size:11.5px;white-space:nowrap;color:#333}',
    '.xlwin .row svg,.xlwin .col svg{width:16px;height:16px;flex:none}',
    '.xlwin .ib{min-width:22px;height:22px;padding:0 2px;display:grid;place-items:center;border-radius:3px;font-size:12px;color:#333;flex:none;white-space:nowrap}.xlwin .ib svg{width:16px;height:16px}',
    '.xlwin .dd{border:1px solid #c8c8c8;border-radius:3px;height:21px;display:flex;align-items:center;justify-content:space-between;padding:0 4px 0 6px;font-size:11.5px;background:#fff;gap:6px}',
    '.xlwin .dd::after{content:"⌄";font-size:10px;color:#666;line-height:0;margin-top:-6px}',
    /* строка формул, лист, ярлыки, строка состояния */
    '.xlwin .xl{border:0;border-radius:0;box-shadow:none;flex:1;min-height:0;display:flex;flex-direction:column;font-family:"Aptos Narrow",Calibri,"Segoe UI",sans-serif}',
    '.xlwin .xl-bar{height:28px;border-radius:0;border-bottom:1px solid #d6d6d6;background:#fff}',
    '.xlwin .xl-name{width:86px;font-size:13px;background:#fff;border-right:1px solid #d6d6d6;justify-items:start;padding-left:8px}',
    '.xlwin .xl-btns{color:#8a8a8a;padding:0 8px}.xlwin .xl-input{font:14px "Aptos Narrow",Calibri,sans-serif}',
    '.xlwin .xl-wrap{flex:1;min-height:0;background:#fff}',
    '.xlwin .xl-grid{font:15px "Aptos Narrow",Calibri,"Segoe UI",sans-serif;min-width:0}',
    '.xlwin .xl-grid th{background:var(--xhd);color:#424242;border:1px solid #dadada;font:13px "Segoe UI",sans-serif;padding:1px 4px;height:22px}',
    '.xlwin .xl-grid th.xl-corner{background:var(--xhd) linear-gradient(135deg,transparent 60%,#bdbdbd 60%,#bdbdbd 72%,transparent 72%) no-repeat right 3px bottom 3px/10px 10px}',
    '.xlwin .xl-grid th.xl-rh{width:40px}',
    '.xlwin .xl-grid th.on{background:#d2e7da;color:var(--xg2);font-weight:600;border-bottom:2px solid var(--xg)}',
    '.xlwin .xl-grid th.xl-rh.on{border-bottom:1px solid #dadada;border-right:2px solid var(--xg)}',
    '.xlwin .xl-grid td{border:1px solid var(--xline);height:20px;padding:0 5px;font-size:15px}',
    '.xlwin .xl-grid td.h{background:#e2efda;color:#000;font-weight:700;text-align:center;font-size:15px;white-space:nowrap}',
    '.xlwin .xl-grid td.xl-sel{outline:2px solid var(--xg);outline-offset:-1px;background:transparent}',
    '.xlwin .xl-grid td.xl-edit{background:#fff2cc}.xlwin .xl-grid td.xl-edit.xl-sel{background:#fff2cc}',
    '.xlwin .xl-grid td.xl-rsel{background:#e3efe7}',
    '.xlwin .xl-handle{background:var(--xg)}.xlwin .xl-celled{border-color:var(--xg);font:15px "Aptos Narrow",Calibri,sans-serif}',
    '.xlwin .xl-status{display:none}',
    '.xlwin .xsh{display:flex;align-items:center;gap:4px;background:#f3f3f3;border-top:1px solid #d6d6d6;font-size:12.5px;padding:0 8px;height:28px;flex:none;color:#555;user-select:none}',
    '.xlwin .xsh .nv{display:flex;gap:10px;color:#9a9a9a;padding-right:6px}',
    '.xlwin .xsh b{background:#fff;color:var(--xg);font-weight:600;padding:5px 16px;box-shadow:inset 0 -2px 0 var(--xg)}',
    '.xlwin .xsh .pl{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;color:#666}',
    '.xlwin .xsh .hs{flex:1;height:10px;margin-left:30px;background:#fff;border:1px solid #dcdcdc;border-radius:5px;position:relative}.xlwin .xsh .hs::after{content:"";position:absolute;left:2px;top:1px;width:38%;height:6px;border-radius:3px;background:#c4c4c4}',
    '.xlwin .xst{display:flex;align-items:center;gap:14px;background:#f3f3f3;font-size:12px;color:#444;padding:0 10px;height:24px;flex:none;user-select:none}',
    '.xlwin .xst .sp{flex:1}.xlwin .xst .zm{display:flex;align-items:center;gap:6px}.xlwin .xst .sl{width:100px;height:2px;background:#9a9a9a;position:relative}.xlwin .xst .sl::after{content:"";position:absolute;left:48px;top:-5px;width:4px;height:12px;background:#444;border-radius:1px}',
    '.xlwin.locked .xl{pointer-events:none}',
    /* условие задания */
    '.split.xlsplit{grid-template-columns:minmax(0,300px) minmax(0,1fr)}',
    /* в этапе, где за листом Excel идёт обычный вопрос, без боковой панели — вопрос на всю ширину */
    '.split.xlsplit.noref{grid-template-columns:minmax(0,1fr)}',
    /* на невысоких экранах (1366×768 в кабинете) лента свёрнута, как по Ctrl+F1 в Excel: остаются вкладки, а лист получает больше строк */
    '@media (max-height:820px){.xlwin .xrib{display:none}.xltasks li{padding:5px 9px;font-size:13px}.xlwin.ribpop .xrib{display:flex;position:absolute;left:0;right:0;top:66px;z-index:30;box-shadow:0 8px 18px rgba(0,0,0,.18)}}',
    '.xlwin .big .bi{display:block;height:30px;font-size:21px;line-height:30px;color:#185c37}.xlwin [data-rib=fx] .big{width:74px}',
    '.xlwin{position:relative}.xlwin [data-tab]{cursor:pointer}.xlwin .xsumb{cursor:pointer;border-radius:4px}.xlwin .xsumb:hover{background:#e5f1e9}',
    '.xlwin .xsumm{display:none;position:absolute;z-index:40;background:#fff;border:1px solid #c8c8c8;border-radius:6px;box-shadow:0 8px 20px rgba(0,0,0,.18);padding:4px 0;min-width:150px;font-size:13px}',
    '.xlwin .xsumm.on{display:block}.xlwin .xsumm div{padding:6px 14px 6px 30px;cursor:pointer;position:relative}.xlwin .xsumm div:hover{background:#e5f1e9}.xlwin .xsumm b{position:absolute;left:11px}',
    '.ref .side.xlside{display:flex;flex-direction:column;justify-content:flex-start;gap:10px;background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px;overflow:auto}',
    '.xlhd{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--acc-d,#b7791f)}',
    '.xlcond{font-size:14px;color:#374151;line-height:1.4}',
    '.xltasks{display:flex;flex-direction:column;gap:6px;margin:0 0 10px;padding:0;list-style:none}',
    '.xltasks li{display:grid;grid-template-columns:26px 1fr;gap:4px 10px;align-items:start;background:#f8f9fe;border:1px solid var(--line);border-radius:12px;padding:6px 10px;font-size:13.5px;line-height:1.32}.xltasks li .pt{grid-column:2;justify-self:start}',
    '.xltasks .nn{width:26px;height:26px;border-radius:50%;background:var(--pri);color:#fff;font-weight:700;display:grid;place-items:center;font-size:14px}',
    '.xltasks .col{font:700 13px Consolas,monospace;background:#e2efda;color:#185c37;border-radius:5px;padding:1px 6px;margin-right:4px}',
    '.xltasks .pt{white-space:nowrap;font-size:13px;font-weight:700;color:var(--pri);background:var(--pri2);border-radius:999px;padding:3px 10px;align-self:center}',
    '.xltasks li.star{background:#fffaf0;border-color:#f3dca8}.xltasks li.star .nn{background:var(--acc);color:#4a3000}.xltasks li.star .pt{background:var(--acc2);color:#7a4b00}',
    '.task.step.xlstep{flex:1 1 auto;min-height:0;display:flex;flex-direction:column}',
    '.stepbox:has(>.task.step.xlstep:not(.scr-off)){flex:1 1 auto;min-height:0}',
    '.stepbox>.task.step.xlstep>.qt{font-size:20px;margin-bottom:6px}',
    '.xlres{font-size:14px;margin-top:6px}',
    /* маленький лист для вопросов */
    '.xlmini{width:100%}.xlmini.xlwin{min-height:0;flex:none}.xlmini .xl-wrap{overflow:hidden}.xlmini .xl-grid{width:100%;table-layout:auto}.xlmini .xl-grid td{height:32px;font-size:17px;padding:0 8px}.xlmini .xl-grid th{font-size:14px;height:26px}.xlmini .xl-bar{height:34px}.xlmini .xl-bar div{font-size:15px}.xlmini .cap{font-size:13px;color:#555;padding:6px 10px;background:#f3f3f3;border-top:1px solid #ddd}',
    '.qvis{margin:2px 0 16px;display:flex;justify-content:center}.qvis .xlmini{max-width:820px}.qvis .tt.sm{margin:0}',
    '.xlmini .xl-grid td.q{color:#b45309;font-weight:700;text-align:center}',
    '.split.xlsplit:has(>.ref>.side.xlvside:not(.scr-off)),.split:has(>.ref>.side.xlvside:not(.scr-off)){grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)}',
    '.ref .side.xlvside{display:flex;flex-direction:column;justify-content:flex-start}.xlvbox{width:100%}.xlvbox .xlmini{max-width:none}',
    '.xlvside .xlmini .xl-grid td{height:42px;font-size:20px;padding:0 10px}.xlvside .xlmini .xl-grid th{font-size:14px;height:28px}.xlvside .xlmini .xl-bar{height:auto!important;min-height:38px}.xlvside .xlmini .xl-bar>div:last-child{font-size:19px!important}',
    '.xlvside .xlmini .cap{font-size:15px;padding:8px 12px;color:#444}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- значки (упрощённые, в духе Fluent) ---------- */
  var I = {
    fx: '<svg viewBox="0 0 32 32"><text x="4" y="23" font-family="Cambria,serif" font-style="italic" font-size="20" fill="#185c37">fx</text></svg>',
    xl: '<svg class="ic" viewBox="0 0 20 20"><rect x="6" y="2" width="12" height="16" rx="2" fill="#fff"/><path d="M6 6h12M6 10h12M6 14h12M12 2v16" stroke="#21a366" stroke-width="1"/><rect x="2" y="5" width="9" height="10" rx="1.5" fill="#185c37"/><path d="M4.3 7.3l3.4 5.4M7.7 7.3l-3.4 5.4" stroke="#fff" stroke-width="1.4"/></svg>',
    paste: '<svg viewBox="0 0 32 32"><rect x="7" y="5" width="16" height="22" rx="2" fill="#f2c94c" stroke="#9a7b14"/><rect x="11" y="3" width="8" height="5" rx="1.5" fill="#fff" stroke="#666"/><rect x="14" y="13" width="14" height="16" rx="1.5" fill="#fff" stroke="#555"/><path d="M17 18h8M17 21h8M17 24h6" stroke="#888"/></svg>',
    cut: '<svg viewBox="0 0 16 16"><circle cx="4.5" cy="12" r="2" fill="none" stroke="#444"/><circle cx="11.5" cy="12" r="2" fill="none" stroke="#444"/><path d="M6 10.5L12 2M10 10.5L4 2" stroke="#444"/></svg>',
    copy: '<svg viewBox="0 0 16 16"><rect x="5" y="5" width="9" height="10" rx="1" fill="#fff" stroke="#444"/><path d="M3 11V2h8" fill="none" stroke="#444"/></svg>',
    brush: '<svg viewBox="0 0 16 16"><path d="M2 3h9v4H2z" fill="#f2c94c" stroke="#8a6a00"/><path d="M11 5h2v4H7v5" fill="none" stroke="#444"/></svg>',
    sum: '<svg viewBox="0 0 16 16"><path d="M12 3H4l5 5-5 5h8" fill="none" stroke="#444" stroke-width="1.4"/></svg>',
    sort: '<svg viewBox="0 0 32 32"><path d="M8 6v20M4 22l4 4 4-4" stroke="#444" fill="none" stroke-width="1.5"/><text x="15" y="13" font-size="9" font-family="Segoe UI" fill="#2b579a">A</text><text x="15" y="26" font-size="9" font-family="Segoe UI" fill="#444">Я</text><path d="M24 8l4 4-4 4" fill="#217346"/></svg>',
    find: '<svg viewBox="0 0 32 32"><circle cx="13" cy="13" r="7" fill="none" stroke="#444" stroke-width="2"/><path d="M18 18l8 8" stroke="#444" stroke-width="3"/></svg>',
    cond: '<svg viewBox="0 0 16 16"><rect x="1.5" y="2" width="13" height="12" fill="#fff" stroke="#666"/><rect x="3" y="4" width="4" height="3" fill="#f28b82"/><rect x="9" y="9" width="4" height="3" fill="#81c995"/><rect x="3" y="9" width="4" height="3" fill="#fde293"/></svg>',
    tbl: '<svg viewBox="0 0 16 16"><rect x="1.5" y="2" width="13" height="12" fill="#fff" stroke="#666"/><rect x="1.5" y="2" width="13" height="3" fill="#5b9bd5"/><path d="M1.5 8h13M1.5 11h13M6 5v9M10 5v9" stroke="#9cc3e6"/></svg>',
    sty: '<svg viewBox="0 0 16 16"><rect x="1.5" y="3" width="13" height="10" fill="#fff" stroke="#666"/><rect x="3" y="5" width="10" height="6" fill="#fde293"/></svg>',
    ins: '<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" fill="#fff" stroke="#666"/><path d="M2 8h12M8 2v12" stroke="#aaa"/><path d="M11 3v4M9 5h4" stroke="#217346" stroke-width="1.5"/></svg>',
    del: '<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" fill="#fff" stroke="#666"/><path d="M2 8h12M8 2v12" stroke="#aaa"/><path d="M9.5 3.5l3 3M12.5 3.5l-3 3" stroke="#c42b1c" stroke-width="1.5"/></svg>',
    fmt: '<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" fill="#fff" stroke="#666"/><path d="M2 6h12M6 2v12" stroke="#aaa"/></svg>',
    fill: '<svg viewBox="0 0 16 16"><path d="M8 2v9M4.5 7.5L8 11l3.5-3.5" fill="none" stroke="#217346" stroke-width="1.5"/><path d="M3 14h10" stroke="#444"/></svg>',
    clr: '<svg viewBox="0 0 16 16"><path d="M3 11l6-7 4 4-5 6H5z" fill="#f9d5d1" stroke="#a33"/><path d="M3 14h10" stroke="#444"/></svg>',
    wrap: '<svg viewBox="0 0 16 16"><path d="M2 4h12M2 8h9a2 2 0 010 4H8M9.5 10.5L8 12l1.5 1.5M2 12h3" fill="none" stroke="#444"/></svg>',
    fup: '<svg viewBox="0 0 16 16"><text x="1" y="13" font-size="12" font-family="Segoe UI" fill="#333">A</text><path d="M11 6l2.5-3L16 6" fill="none" stroke="#333" stroke-width="1.2"/></svg>',
    fdn: '<svg viewBox="0 0 16 16"><text x="2" y="13" font-size="10" font-family="Segoe UI" fill="#333">A</text><path d="M11 3l2.5 3L16 3" fill="none" stroke="#333" stroke-width="1.2"/></svg>',
    merge: '<svg viewBox="0 0 16 16"><rect x="1.5" y="3" width="13" height="10" fill="#fff" stroke="#666"/><path d="M4 8h8M10 6l2 2-2 2M6 6L4 8l2 2" fill="none" stroke="#217346"/></svg>'
  };
  function al(kind) { /* значок выравнивания */
    var y = { t: [3, 6, 9], m: [5, 8, 11], b: [7, 10, 13] }[kind], x = { l: [2, 2, 2], c: [3, 2, 4], r: [4, 2, 6] }[kind];
    if (y) return '<svg viewBox="0 0 16 16">' + y.map(function (v) { return '<path d="M3 ' + v + 'h10" stroke="#444"/>'; }).join('') + '</svg>';
    return '<svg viewBox="0 0 16 16">' + [4, 7, 10, 13].map(function (v, i) { var w = i % 2 ? 8 : 12, x0 = kind === 'l' ? 2 : kind === 'r' ? 14 - w : (16 - w) / 2; return '<path d="M' + x0 + ' ' + v + 'h' + w + '" stroke="#444"/>'; }).join('') + '</svg>';
  }
  function grp(label, body) { return '<div class="grp"><div class="b">' + body + '</div><div class="l">' + label + '</div></div>'; }
  function top(file) {
    return '<div class="xtb">' + I.xl + '<span class="as">Автосохранение <span class="tg"></span></span><span class="qa"><span>💾</span><span>↶</span><span>↷</span></span>' +
      '<span class="xtt">' + esc(file) + ' • Сохранено</span><span class="srch">🔍 Поиск (Alt+Q)</span><span class="av">УЧ</span>' +
      '<span class="wc"><span>&#x2014;</span><span>&#x25A2;</span><span>&#x2715;</span></span></div>' +
      '<div class="xtabs"><span>Файл</span><span class="on" data-tab="home">Главная</span><span>Вставка</span><span>Разметка страницы</span><span data-tab="fx">Формулы</span><span>Данные</span><span>Рецензирование</span><span>Вид</span><span>Справка</span><span class="sp"></span><span class="cm">🗨 Примечания</span><span class="sh">Общий доступ</span></div>' +
      '<div class="xrib"><div class="in" data-rib="home">' +
      grp('Буфер обмена', '<div class="big">' + I.paste + 'Вставить</div><div class="col"><div class="row">' + I.cut + '</div><div class="row">' + I.copy + '</div><div class="row">' + I.brush + '</div></div>') +
      grp('Шрифт', '<div class="col"><div class="row"><span class="dd" style="width:104px">Aptos Narrow</span><span class="dd" style="width:40px">11</span><span class="ib">' + I.fup + '</span><span class="ib">' + I.fdn + '</span></div>' +
        '<div class="row"><span class="ib"><b>Ж</b></span><span class="ib"><i>К</i></span><span class="ib"><u>Ч</u></span><span class="ib">⊞</span><span class="ib" style="box-shadow:inset 0 -3px 0 #ffff00">🪣</span><span class="ib" style="box-shadow:inset 0 -3px 0 #c00000">A</span></div></div>') +
      grp('Выравнивание', '<div class="col"><div class="row">' + al('t') + al('m') + al('b') + '<span class="ib">ab↗</span>' + I.wrap + 'Перенести текст</div><div class="row">' + al('l') + al('c') + al('r') + '<span class="ib">⇤</span><span class="ib">⇥</span>' + I.merge + 'Объединить и поместить в центре</div></div>') +
      grp('Число', '<div class="col"><div class="row"><span class="dd" style="width:112px">Общий</span></div><div class="row"><span class="ib">₸</span><span class="ib">%</span><span class="ib">000</span><span class="ib">←,0</span><span class="ib">,00→</span></div></div>') +
      grp('Стили', '<div class="col"><div class="row">' + I.cond + 'Условное форматирование</div><div class="row">' + I.tbl + 'Форматировать как таблицу</div><div class="row">' + I.sty + 'Стили ячеек</div></div>') +
      grp('Ячейки', '<div class="col"><div class="row">' + I.ins + 'Вставить</div><div class="row">' + I.del + 'Удалить</div><div class="row">' + I.fmt + 'Формат</div></div>') +
      grp('Редактирование', '<div class="col"><div class="row xsumb" data-sum="1">' + I.sum + 'Автосумма ⌄</div><div class="row">' + I.fill + 'Заполнить</div><div class="row">' + I.clr + 'Очистить</div></div><div class="big">' + I.sort + 'Сортировка и фильтр</div><div class="big">' + I.find + 'Найти и выделить</div>') +
      '</div>' +
      '<div class="in" data-rib="fx" style="display:none">' +
      grp('Библиотека функций', '<div class="big">' + I.fx + 'Вставить функцию</div><div class="big xsumb" data-sum="1">' + I.sum + 'Автосумма ⌄</div><div class="big"><span class="bi">★</span>Последние ⌄</div><div class="big"><span class="bi">?!</span>Логические ⌄</div><div class="big"><span class="bi">A</span>Текстовые ⌄</div><div class="big"><span class="bi">θ</span>Математич. ⌄</div>') +
      grp('Определённые имена', '<div class="col"><div class="row">Присвоить имя</div><div class="row">Использовать в формуле</div><div class="row">Создать из выделенного</div></div>') +
      grp('Зависимости формул', '<div class="col"><div class="row">Влияющие ячейки</div><div class="row">Зависимые ячейки</div><div class="row">Убрать стрелки</div></div><div class="col"><div class="row">Показать формулы</div><div class="row">Проверка наличия ошибок</div><div class="row">Вычислить формулу</div></div>') +
      '</div></div>' +
      '<div class="xsumm"><div data-fn="СУММ"><b>Σ</b>Сумма</div><div data-fn="СРЗНАЧ">Среднее</div><div data-fn="МАКС">Максимум</div><div data-fn="МИН">Минимум</div></div>';
  }
  /* лента работает как в Excel: вкладки «Главная» / «Формулы», Автосумма с меню; на невысоком экране лента свёрнута и раскрывается щелчком по вкладке */
  function wireRibbon(win, g) {
    var menu = win.querySelector('.xsumm'), rib = win.querySelector('.xrib');
    function tab(name) {
      win.querySelectorAll('[data-tab]').forEach(function (t) { t.classList.toggle('on', t.dataset.tab === name); });
      win.querySelectorAll('[data-rib]').forEach(function (r) { r.style.display = r.dataset.rib === name ? '' : 'none'; });
    }
    win.querySelectorAll('[data-tab]').forEach(function (t) { t.addEventListener('mousedown', function (e) { e.preventDefault(); var same = t.classList.contains('on'); tab(t.dataset.tab); win.classList.toggle('ribpop', !same || !win.classList.contains('ribpop')); fit(win); }); });
    win.querySelectorAll('.xsumb').forEach(function (b) { b.addEventListener('mousedown', function (e) {
      e.preventDefault(); e.stopPropagation(); var r = b.getBoundingClientRect(), w = win.getBoundingClientRect(), z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z')) || 1;
      menu.style.left = ((r.left - w.left) / z) + 'px'; menu.style.top = ((r.bottom - w.top) / z + 2) + 'px'; menu.classList.toggle('on'); }); });
    menu.addEventListener('mousedown', function (e) { var it = e.target.closest('[data-fn]'); e.preventDefault(); e.stopPropagation(); if (!it) return; menu.classList.remove('on'); win.classList.remove('ribpop'); g.autoSum(it.dataset.fn); });
    document.addEventListener('mousedown', function (e) { if (!menu.contains(e.target)) menu.classList.remove('on'); if (!rib.contains(e.target) && !e.target.closest('[data-tab]')) win.classList.remove('ribpop'); });
  }
  function bottom() {
    return '<div class="xsh"><span class="nv">◀ ▶</span><b>Лист1</b><span class="pl">⊕</span><span class="hs"></span></div>' +
      '<div class="xst"><span>Готово</span><span>♿ Специальные возможности: всё в порядке</span><span class="sp"></span><span>▦ ▤ ▧</span><span class="zm">−<span class="sl"></span>+ 100%</span></div>';
  }
  /* маленький статичный лист для вопросов: cells {A1:'…'}, cols, rows, sel, f — формула в строке формул, q — клетка с «?» */
  function mini(o) {
    var cols = o.cols, rows = o.rows, h = '<div class="xlwin xlmini"><div class="xtb">' + I.xl + '<span class="xtt">' + esc(o.file || 'Книга1.xlsx') + ' - Excel</span><span class="srch" style="visibility:hidden"></span><span class="wc"><span>&#x2014;</span><span>&#x25A2;</span><span>&#x2715;</span></span></div>' +
      '<div class="xl"><div class="xl-bar" style="display:flex;align-items:center"><div class="xl-name" style="display:grid;align-items:center;height:100%">' + (o.sel || '') + '</div><div class="xl-btns" style="display:flex;align-items:center;height:100%"><span>✕</span><span>✓</span><span class="xl-fx">fx</span></div><div style="padding:0 10px;font:14px Calibri,sans-serif">' + esc(o.f || '') + '</div></div>' +
      '<div class="xl-wrap"><table class="xl-grid"><thead><tr><th class="xl-corner"></th>';
    for (var c = 1; c <= cols; c++) { var cn = XL.colName(c); h += '<th class="' + (o.sel && o.sel.replace(/\d+/, '') === cn ? 'on' : '') + '" style="' + (o.widths && o.widths[c - 1] ? 'width:' + o.widths[c - 1] + 'px' : '') + '">' + cn + '</th>'; }
    h += '</tr></thead><tbody>';
    for (var r = 1; r <= rows; r++) {
      h += '<tr><th class="xl-rh' + (o.sel && +o.sel.replace(/\D+/, '') === r ? ' on' : '') + '">' + r + '</th>';
      for (c = 1; c <= cols; c++) { var a = XL.colName(c) + r, v = o.cells[a]; var cls = (o.head && r === 1 ? 'h' : '') + (a === o.sel ? ' xl-sel' : '') + (a === o.q ? ' q' : '') + (typeof v === 'number' ? ' xl-num' : '');
        h += '<td class="' + cls + '">' + (a === o.q ? '?' : v == null ? '' : esc(String(v))) + '</td>'; }
      h += '</tr>';
    }
    return h + '</tbody></table></div></div>' + (o.cap ? '<div class="cap">' + o.cap + '</div>' : '') + '</div>';
  }
  CMU.xl = { mini: mini };
  /* лента и вкладки: то, что не помещается по ширине, скрывается целиком (как Excel сворачивает группы), а не обрезается */
  function fit(win) {
    function run() {
      [['.xrib .in', '.grp'], ['.xtabs', 'span:not(.sp):not(.cm):not(.sh)']].forEach(function (p) {
        var box = win.querySelector(p[0]); if (!box || !box.clientWidth) return;
        var items = box.querySelectorAll(p[1]); items.forEach(function (x) { x.style.display = ''; });
        var right = box.getBoundingClientRect().right - (p[0] === '.xtabs' ? (box.querySelector('.cm').getBoundingClientRect().width + box.querySelector('.sh').getBoundingClientRect().width + 16 * (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z')) || 1)) : 4);
        var cut = false; items.forEach(function (x) { if (cut || x.getBoundingClientRect().right > right) { cut = true; x.style.display = 'none'; } });
      });
    }
    setTimeout(run, 0);
    if (window.ResizeObserver) new ResizeObserver(run).observe(win);
  }

  function norm(v) { return typeof v === 'string' ? v.trim().toLowerCase().replace(/ё/g, 'е') : v; }
  function rowOf(r) { return [r[1], r[2], r[3], r[1] + r[2] + r[3]]; }
  var AGG = { avg: function (a) { return a.reduce(function (p, q) { return p + q; }, 0) / a.length; }, max: function (a) { return Math.max.apply(null, a); }, min: function (a) { return Math.min.apply(null, a); } };
  function near(a, b) { return typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-9; }

  T.xlsheet = {
    wantsSide: function () { return true; },
    render: function (t, w, ctx) {
      w.classList.add('xlstep');
      var head = ctx.pick(t.head), rows = ctx.pick(t.rows), tasks = ctx.pick(t.tasks) || [], rt = ctx.pick(t.rtasks) || [], star = ctx.pick(t.star), cs = ctx.pick(t.cstar), all = tasks.concat(star ? [star] : []);
      rt.forEach(function (x, i) { x.r = rows.length + 2 + i; x.cell = 'B' + x.r + ':D' + x.r; });
      /* условие и пункты — в левой колонке, окно Excel — справа на всю высоту */
      var side = ctx.side ? ctx.side() : w; if (ctx.side) { side.classList.add('xlside'); side.closest('.split').classList.add('xlsplit'); }
      side.appendChild(ctx.el('div', 'xlhd', 'Условие'));
      if (t.cond) side.appendChild(ctx.el('div', 'xlcond', ctx.pick(t.cond)));
      var list = ctx.el('ol', 'xltasks');
      rt.concat(all).concat(cs ? [cs] : []).forEach(function (x, k) { var isS = x === star || x === cs; list.insertAdjacentHTML('beforeend', '<li class="' + (isS ? 'star' : '') + '"><span class="nn">' + (isS ? '★' : k + 1) + '</span><span><span class="col">' + (x.cell || x.col) + '</span>' + x.text + '</span><span class="pt">' + (isS ? '+1 бонус' : (x.pts || 2) + ' б.') + '</span></li>'); });
      side.appendChild(list);
      var win = ctx.el('div', 'xlwin');
      win.innerHTML = top(ctx.pick(t.file) || 'Книга1.xlsx');
      var gd = document.createElement('div'); win.appendChild(gd);
      win.insertAdjacentHTML('beforeend', bottom());
      w.appendChild(win);
      var data = {}, ed = {}, styles = {}, nc = head.length;
      head.forEach(function (h, i) { var a = XL.colName(i + 1) + '1'; data[a] = h; styles[a] = 'h'; });
      rows.forEach(function (r, i) { var n = i + 2; data['A' + n] = r[0]; data['B' + n] = r[1]; data['C' + n] = r[2]; data['D' + n] = r[3]; data['E' + n] = '=СУММ(B' + n + ':D' + n + ')'; all.forEach(function (x) { ed[x.col + n] = 1; }); });
      if (cs) { var csr = +cs.cell.replace(/\D+/, ''); data['A' + csr] = cs.label; styles['A' + csr] = 'lbl'; ed[cs.cell] = 1; }
      rt.forEach(function (x) { data['A' + x.r] = x.label; styles['A' + x.r] = 'lbl'; ['B', 'C', 'D'].forEach(function (c) { ed[c + x.r] = 1; }); });
      /* лист целиком: кроме таблицы — пустые строки и столбцы до края окна, как в Excel */
      var EXC = 6, EXR = 24, wd = (ctx.pick(t.widths) || []).slice(); for (var e = 0; e < EXC; e++) wd.push(72);
      var g = new XLGrid(gd, { cols: nc + EXC, rows: rows.length + 1 + EXR, data: data, styles: styles, editable: ed, select: rt.length ? 'B' + rt[0].r : tasks[0].col + '2', widths: wd });
      g.tbl.style.width = (wd.reduce(function (a, b) { return a + (b || 72); }, 0) + 42) + 'px'; g.tbl.style.minWidth = '100%';
      fit(win); wireRibbon(win, g);
      var res = ctx.el('div', 'xlres'); w.appendChild(res);
      var inst = { g: g, rows: rows, tasks: tasks, rt: rt, star: star, cs: cs, ed: ed, nc: nc, res: res, win: win };
      inst.empty = function () { return tasks.some(function (x) { return g.get(x.col + '2') === undefined; }) || rt.some(function (x) { return g.get('B' + x.r) === undefined; }); };
      inst.lock = function () { win.classList.add('locked'); };
      return inst;
    },
    solve: function (t, inst) {
      inst.tasks.concat(inst.star ? [inst.star] : []).forEach(function (x) { inst.rows.forEach(function (r, i) { var n = i + 2; inst.g.set(x.col + n, x.sol.replace(/\{r\}/g, n)); }); });
      if (inst.cs) inst.g.set(inst.cs.cell, inst.cs.sol);
      (inst.rt || []).forEach(function (x) { ['B', 'C', 'D'].forEach(function (c) { inst.g.set(c + x.r, x.sol.replace(/\{c\}/g, c).replace(/\{n\}/g, inst.rows.length + 1)); }); });
      inst.g.render && inst.g.render();
    },
    grade: function (t, inst, ctx) {
      var g = inst.g, rows = inst.rows, probe = ctx.pick(t.probe) || [];
      if (g.mode === 'edit') g.commit(false);
      function one(x) {
        var a2 = x.col + '2', f = g.get(a2), p1 = 0, p2 = 0;
        if (typeof f === 'string' && f[0] === '=') {
          var r0 = g.check(a2);
          if (r0.ok && x.fn.every(function (fn) { return r0.used[fn]; })) {
            var ok = true;
            rows.map(function (r) { return r.slice(1); }).concat(probe).forEach(function (tr) {
              var sm = tr[0] + tr[1] + tr[2];
              var r = XL.run(f, function (c, rr) { if (rr !== 2) return undefined; return c >= 2 && c <= 4 ? tr[c - 2] : c === 5 ? sm : undefined; });
              if (!r.ok || norm(r.value) !== norm(x.ans([tr[0], tr[1], tr[2], sm]))) ok = false;
            });
            if (ok) p1 = 1;
          }
        }
        var allOk = true;
        rows.forEach(function (r, k) { var a = x.col + (k + 2), raw = g.get(a); if (typeof raw !== 'string' || raw[0] !== '=') { allOk = false; return; } var c = g.check(a); if (!c.ok || norm(c.value) !== norm(x.ans(rowOf(r)))) allOk = false; });
        if (allOk) p2 = 1;
        return { p: p1 + p2, p1: p1, p2: p2, f: f || '' };
      }
      /* задания по строке: статистика столбцов B:D */
      var rprobe = ctx.pick(t.rprobe) || [], last = rows.length + 1;
      function colVals(ci) { return rows.map(function (r) { return r[ci]; }); }
      function oneR(x) {
        var aB = 'B' + x.r, f = g.get(aB), p1 = 0, p2 = 0, fun = AGG[x.row];
        if (typeof f === 'string' && f[0] === '=') {
          var r0 = g.check(aB);
          if (r0.ok && x.fn.every(function (fn) { return r0.used[fn]; }) && near(r0.value, fun(colVals(1)))) {
            var ok = true;
            rprobe.forEach(function (pv) { var r = XL.run(f, function (c, rr) { return c === 2 && rr >= 2 && rr <= last ? pv[rr - 2] : undefined; });
              if (!r.ok || !near(r.value, fun(pv))) ok = false; });
            if (ok) p1 = 1;
          }
        }
        var allOk = ['B', 'C', 'D'].every(function (c, i) { var a = c + x.r, raw = g.get(a); if (typeof raw !== 'string' || raw[0] !== '=') return false; var cc = g.check(a); return cc.ok && x.fn.every(function (fn) { return cc.used[fn]; }) && near(cc.value, fun(colVals(i + 1))); });
        if (allOk) p2 = 1;
        if ((x.pts || 2) === 1) return { p: p1 && p2 ? 1 : 0, p1: p1, p2: p2, f: f || '', one: true };
        return { p: p1 + p2, p1: p1, p2: p2, f: f || '' };
      }
      var RR = (inst.rt || []).map(oneR);
      var R = inst.tasks.map(one), p = 0, crit = [];
      RR.forEach(function (r, i) { var x = inst.rt[i]; p += r.p;
        if (r.one) crit.push({ t: x.t + ': формулы в ' + x.cell + ' верные', ok: r.p });
        else { crit.push({ t: x.t + ': формула в B' + x.r + ' верная', ok: r.p1 }); crit.push({ t: x.t + ': строка ' + x.cell + ' верная', ok: r.p2 }); } });
      R.forEach(function (r, i) { var x = inst.tasks[i]; p += r.p;
        crit.push({ t: x.t + ': формула в ' + x.col + '2 верная', ok: r.p1 }); crit.push({ t: x.t + ': столбец ' + x.col + '2:' + x.col + (rows.length + 1) + ' верный', ok: r.p2 }); });
      var bonus = 0, rs = null;
      if (inst.star && g.get(inst.star.col + '2') !== undefined) { rs = one(inst.star); bonus = rs.p === 2 ? 1 : 0; crit.push({ t: '★ ' + inst.star.t + ' (бонус +1)', ok: bonus }); }
      var csOk = null;
      if (inst.cs && g.get(inst.cs.cell) !== undefined) {
        var cf = g.get(inst.cs.cell), c0 = g.check(inst.cs.cell); csOk = 0;
        if (typeof cf === 'string' && cf[0] === '=' && c0.ok && inst.cs.fn.every(function (fn) { return c0.used[fn]; }) && norm(c0.value) === norm(inst.cs.ans(colVals(1)))) {
          csOk = 1; (ctx.pick(t.cprobe) || rprobe).forEach(function (pv) { var r = XL.run(cf, function (c, rr) { return c === 2 && rr >= 2 && rr <= last ? pv[rr - 2] : undefined; }); if (!r.ok || norm(r.value) !== norm(inst.cs.ans(pv))) csOk = 0; });
        }
        bonus += csOk; crit.push({ t: '★ ' + inst.cs.t + ' (бонус +1)', ok: csOk });
      }
      /* снимок листа для учителя */
      var cells = [], fm = {}, bad = [];
      for (var r = 1; r <= Math.max(rows.length + 1 + (inst.rt || []).length, inst.cs ? +inst.cs.cell.replace(/\D+/, '') : 0); r++) { var row = []; for (var c = 1; c <= inst.nc; c++) { var a = XL.colName(c) + r, raw = g.get(a), v = '';
        if (typeof raw === 'string' && raw[0] === '=') { var x2 = g.check(a); v = x2.ok ? XL.fmt(x2.value) : x2.code; if (inst.ed[a]) fm[a] = raw; }
        else if (raw !== undefined && raw !== null) { v = typeof raw === 'number' ? XL.fmt(raw) : String(raw); if (inst.ed[a]) fm[a] = String(raw); }
        row.push(v); } cells.push(row); }
      inst.tasks.concat(rs ? [inst.star] : []).forEach(function (x) { rows.forEach(function (rw, k) { var a = x.col + (k + 2), c = g.check(a); if (g.get(a) === undefined || !c.ok || norm(c.value) !== norm(x.ans(rowOf(rw)))) bad.push(a); }); });
      (inst.rt || []).forEach(function (x, i) { var fun = AGG[x.row]; ['B', 'C', 'D'].forEach(function (c, j) { var a = c + x.r, cc = g.check(a); if (g.get(a) === undefined || !cc.ok || !near(cc.value, fun(colVals(j + 1)))) bad.push(a); }); });
      inst.res.innerHTML = RR.map(function (r, i) { return inst.rt[i].t + ': <b>' + r.p + ' из ' + (inst.rt[i].pts || 2) + '</b>'; }).concat(R.map(function (r, i) { return inst.tasks[i].t + ': <b>' + r.p + ' из 2</b>'; })).join(' · ') + (rs ? ' · ★: <b>' + (rs.p === 2 ? '+1 бонус' : 'не засчитано') + '</b>' : '') + (csOk !== null ? ' · ★ ' + inst.cs.cell + ': <b>' + (csOk ? '+1 бонус' : 'не засчитано') + '</b>' : '');
      return { pts: p, bonus: bonus, answer: RR.concat(R).map(function (r) { return r.f; }).join(' || ') + (rs ? ' || ★ ' + rs.f + (rs.p === 2 ? ' (бонус +1)' : ' (без бонуса)') : '') + (csOk !== null ? ' || ★ ' + g.get(inst.cs.cell) + (csOk ? ' (бонус +1)' : ' (без бонуса)') : ''),
        grid: { cells: cells, f: fm, edit: Object.keys(inst.ed), bad: bad }, crit: crit };
    }
  };

  /* ---------- type: 'xlcalc' — лист с произвольной таблицей и заданиями на ячейку или столбец ----------
     head, rows (['Пн', -12, -19], …), widths, file, cond,
     items: [{ kind: 'cell', cell: 'B10', label: 'Размах', fn: ['МАКС','МИН'], pts: 1, t, text, ans: function (rows) {…}, sol },
             { kind: 'col', col: 'D', fn: ['СРЗНАЧ'], abs: true, pts: 2|1, t, text, ans: function (rows, i) {…}, sol: '=B{r}-СРЗНАЧ($B$2:$B$8)' }],
     star: та же форма — бонус +1; probes: другие наборы rows той же формы (только числа меняются) */
  function calcGetter(g, rows, depth) {
    var n = rows.length;
    return function get(c, rr) {
      if (rr >= 2 && rr <= n + 1 && c >= 2 && c <= rows[0].length) { var v = rows[rr - 2][c - 1]; return v === null ? undefined : v; }
      var a = XL.colName(c) + rr, raw = g.get(a);
      if (typeof raw === 'string' && raw[0] === '=' && (depth || 0) < 6) { var r = XL.run(raw, calcGetter(g, rows, (depth || 0) + 1)); if (!r.ok) throw { code: r.code }; return r.value; }
      return raw;
    };
  }
  function same(a, b) { if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-9; return norm(a) === norm(b); }
  T.xlcalc = {
    wantsSide: function () { return true; },
    render: function (t, w, ctx) {
      w.classList.add('xlstep');
      var head = ctx.pick(t.head), rows = ctx.pick(t.rows), items = ctx.pick(t.items) || [], star = typeof ctx.pick(t.star) === "object" ? ctx.pick(t.star) : null, all = items.concat(star ? [star] : []);
      var side = ctx.side ? ctx.side() : w; if (ctx.side) { side.classList.add('xlside'); side.closest('.split').classList.add('xlsplit'); }
      side.appendChild(ctx.el('div', 'xlhd', 'Условие'));
      if (t.cond) side.appendChild(ctx.el('div', 'xlcond', ctx.pick(t.cond)));
      var list = ctx.el('ol', 'xltasks');
      all.forEach(function (x, k) { var isS = x === star, where = x.kind === 'col' ? x.col + '2:' + x.col + (rows.length + 1) : x.cell;
        list.insertAdjacentHTML('beforeend', '<li class="' + (isS ? 'star' : '') + '"><span class="nn">' + (isS ? '★' : k + 1) + '</span><span><span class="col">' + where + '</span>' + x.text + '</span>' + (isS ? '' : '<span class="pt">' + (x.pts || 1) + ' б.</span>') + '</li>'); });
      side.appendChild(list);
      var win = ctx.el('div', 'xlwin'); win.innerHTML = top(ctx.pick(t.file) || 'Книга1.xlsx');
      var gd = document.createElement('div'); win.appendChild(gd); win.insertAdjacentHTML('beforeend', bottom()); w.appendChild(win);
      var data = {}, ed = {}, styles = {}, nc = head.length, maxR = rows.length + 1;
      head.forEach(function (h, i) { var a = XL.colName(i + 1) + '1'; data[a] = h; styles[a] = 'h'; });
      rows.forEach(function (r, i) { r.forEach(function (v, j) { if (v !== null && v !== undefined) data[XL.colName(j + 1) + (i + 2)] = v; }); });
      all.forEach(function (x) {
        if (x.kind === 'col') rows.forEach(function (r, i) { ed[x.col + (i + 2)] = 1; });
        else { var rn = +x.cell.replace(/\D+/, ''); maxR = Math.max(maxR, rn); ed[x.cell] = 1; if (x.label) { data['A' + rn] = x.label; styles['A' + rn] = 'lbl'; } }
      });
      var EXC = 5, EXR = 20, wd = (ctx.pick(t.widths) || []).slice(); for (var e = 0; e < EXC; e++) wd.push(72);
      var first = all[0], sel = first.kind === 'col' ? first.col + '2' : first.cell;
      var g = new XLGrid(gd, { cols: nc + EXC, rows: maxR + EXR, data: data, styles: styles, editable: ed, select: sel, widths: wd });
      g.tbl.style.width = (wd.reduce(function (a, b) { return a + (b || 72); }, 0) + 42) + 'px'; g.tbl.style.minWidth = '100%';
      fit(win); wireRibbon(win, g);
      var res = ctx.el('div', 'xlres'); w.appendChild(res);
      var inst = { g: g, rows: rows, items: items, star: star, ed: ed, nc: nc, res: res, win: win, maxR: maxR };
      inst.empty = function () { return items.some(function (x) { return g.get(x.kind === 'col' ? x.col + '2' : x.cell) === undefined; }); };
      inst.lock = function () { win.classList.add('locked'); };
      inst.state = function () { var m = {}; Object.keys(ed).forEach(function (a) { var v = g.get(a); if (v !== undefined) m[a] = v; }); return m; };
      inst.restore = function (m) { Object.keys(m || {}).forEach(function (a) { if (ed[a]) g.set(a, m[a]); }); };
      return inst;
    },
    solve: function (t, inst) {
      inst.items.concat(inst.star ? [inst.star] : []).forEach(function (x) {
        if (x.kind === 'col') inst.rows.forEach(function (r, i) { inst.g.set(x.col + (i + 2), x.sol.replace(/\{r\}/g, i + 2)); });
        else inst.g.set(x.cell, x.sol);
      });
    },
    grade: function (t, inst, ctx) {
      var g = inst.g, rows = inst.rows, probes = ctx.pick(t.probes) || [];
      if (g.mode === 'edit') g.commit(false);
      function evalOk(f, x, set, i) {
        if (typeof f !== 'string' || f[0] !== '=') return false;
        if (x.abs && f.indexOf('$') < 0) return false;
        var r = XL.run(f, calcGetter(g, set));
        return r.ok && x.fn.every(function (fn) { return r.used[fn]; }) && same(r.value, x.kind === 'col' ? x.ans(set, i) : x.ans(set));
      }
      function rowOk(x, i) { var f = g.get(x.col + (i + 2)); return [rows].concat(probes).every(function (set) { return evalOk(f, x, set, i); }); }
      function one(x) {
        if (x.kind === 'col') { var p1 = rowOk(x, 0) ? 1 : 0, p2 = rows.every(function (r, i) { return rowOk(x, i); }) ? 1 : 0;
          return (x.pts || 1) === 2 ? { p: p1 + p2, p1: p1, p2: p2 } : { p: p1 && p2 ? 1 : 0, one: true }; }
        var f = g.get(x.cell), ok = [rows].concat(probes).every(function (set) { return evalOk(f, x, set); });
        return { p: ok ? (x.pts || 1) : 0, one: true };
      }
      var p = 0, crit = [], bad = [];
      inst.items.forEach(function (x) { var r = one(x), where = x.kind === 'col' ? x.col + '2:' + x.col + (rows.length + 1) : x.cell; p += r.p;
        if (r.one) crit.push({ t: x.t + ': ' + where + ' верно', ok: r.p });
        else { crit.push({ t: x.t + ': формула в ' + x.col + '2 верная', ok: r.p1 }); crit.push({ t: x.t + ': столбец ' + where + ' верный', ok: r.p2 }); } });
      var bonus = 0;
      if (inst.star && g.get(inst.star.kind === 'col' ? inst.star.col + '2' : inst.star.cell) !== undefined) { var rs = one(inst.star); bonus = rs.p ? 1 : 0; crit.push({ t: '★ ' + inst.star.t, ok: bonus }); }
      inst.items.concat(inst.star ? [inst.star] : []).forEach(function (x) {
        if (x.kind === 'col') rows.forEach(function (r, i) { if (!rowOk(x, i)) bad.push(x.col + (i + 2)); });
        else if (!one(x).p) bad.push(x.cell);
      });
      var cells = [], fm = {};
      for (var r = 1; r <= inst.maxR; r++) { var row = []; for (var c = 1; c <= inst.nc; c++) { var a = XL.colName(c) + r, raw = g.get(a), v = '';
        if (typeof raw === 'string' && raw[0] === '=') { var x2 = g.check(a); v = x2.ok ? XL.fmt(x2.value) : x2.code; if (inst.ed[a]) fm[a] = raw; }
        else if (raw !== undefined && raw !== null) { v = typeof raw === 'number' ? XL.fmt(raw) : String(raw); if (inst.ed[a]) fm[a] = String(raw); }
        row.push(v); } cells.push(row); }
      inst.res.innerHTML = crit.map(function (c) { return (c.ok ? '✔ ' : '✘ ') + c.t; }).join(' · ');
      return { pts: p, bonus: bonus, answer: Object.keys(fm).map(function (a) { return a + ': ' + fm[a]; }).join(' || '), grid: { cells: cells, f: fm, edit: Object.keys(inst.ed), bad: bad }, crit: crit };
    }
  };
})(CMU.types, CMU.util);
