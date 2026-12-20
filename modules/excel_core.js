/* «Цифровой маршрут урока» — модуль Excel (8 класс).
   Движок формул XL и лист XLGrid перенесены из маршрутных листов 8 класса без изменений; добавлено окно Excel и тип задания xlsheet. */
/* Мини-движок формул (рус. Excel): СУММ, СРЗНАЧ, МАКС, МИН, ABS, КОРЕНЬ, СТЕПЕНЬ, СУММЕСЛИ, ЕСЛИ, И, ИЛИ, НЕ;
   + - * / ^ & = <> < > <= >=; ссылки A1, $A$1, диапазоны A1:B5; ИСТИНА / ЛОЖЬ.
   Как в Excel: адрес, набранный русскими буквами (В2, С5), не распознаётся — #ИМЯ?. */
var XL = (function () {
  var FN_ALIAS = { 'SUM': 'СУММ', 'СУММ': 'СУММ', 'ABS': 'ABS', 'АБС': 'ABS', 'SQRT': 'КОРЕНЬ', 'КОРЕНЬ': 'КОРЕНЬ',
    'POWER': 'СТЕПЕНЬ', 'СТЕПЕНЬ': 'СТЕПЕНЬ', 'SUMIF': 'СУММЕСЛИ', 'СУММЕСЛИ': 'СУММЕСЛИ',
    'IF': 'ЕСЛИ', 'ЕСЛИ': 'ЕСЛИ', 'AND': 'И', 'И': 'И', 'OR': 'ИЛИ', 'ИЛИ': 'ИЛИ', 'NOT': 'НЕ', 'НЕ': 'НЕ',
    'AVERAGE': 'СРЗНАЧ', 'СРЗНАЧ': 'СРЗНАЧ', 'MAX': 'МАКС', 'МАКС': 'МАКС', 'MIN': 'МИН', 'МИН': 'МИН' };
  function XErr(code, msg) { this.code = code; this.msg = msg; }
  function err(code, msg) { throw new XErr(code, msg); }
  function colNum(s) { var n = 0; for (var i = 0; i < s.length; i++) n = n * 26 + (s.charCodeAt(i) - 64); return n; }
  function colName(n) { var s = ''; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }

  function tokenize(src) {
    var t = [], i = 0, s = src;
    while (i < s.length) {
      var ch = s[i];
      if (ch === ' ' || ch === ' ') { i++; continue; }
      if (ch === '"' || ch === '«' || ch === '“') {
        var close = ch === '"' ? '"' : (ch === '«' ? '»' : '”'); var j = i + 1;
        while (j < s.length && s[j] !== close && s[j] !== '"') j++;
        if (j >= s.length) err('#ОШИБКА', 'Не закрыта кавычка в тексте условия.');
        t.push({ k: 'str', v: s.slice(i + 1, j) }); i = j + 1; continue;
      }
      var m = /^\$?([A-Z]{1,2})\$?(\d+)(:\$?([A-Z]{1,2})\$?(\d+))?/i.exec(s.slice(i));
      if (m && !/^[A-Za-zА-Яа-яЁё(]/.test(s.slice(i + m[0].length).replace(/^\s+/, '')) && !/[A-Za-zА-Яа-яЁё]/.test(s[i - 1] || '')) {
        var a = m[1].toUpperCase();
        if (m[3]) t.push({ k: 'range', c1: colNum(a), r1: +m[2], c2: colNum(m[4].toUpperCase()), r2: +m[5] });
        else t.push({ k: 'ref', c: colNum(a), r: +m[2] });
        i += m[0].length; continue;
      }
      var cy = /^\$?([A-Za-zА-Яа-яЁё]{1,2})\$?(\d+)/.exec(s.slice(i));
      if (cy && /[А-Яа-яЁё]/.test(cy[1]) && !/[A-Za-zА-Яа-яЁё]/.test(s[i - 1] || '')) {
        t.push({ k: 'badref', v: cy[0] }); i += cy[0].length; continue;
      }
      var nm = /^\d+([.,]\d+)?/.exec(s.slice(i));
      if (nm) { t.push({ k: 'num', v: parseFloat(nm[0].replace(',', '.')) }); i += nm[0].length; continue; }
      var fm = /^[A-ZА-ЯЁ]+/i.exec(s.slice(i));
      if (fm) { t.push({ k: 'name', v: fm[0].toUpperCase().replace(/Ё/g, 'Е'), raw: fm[0] }); i += fm[0].length; continue; }
      var cmp = /^(<=|>=|<>|=>|=<|<|>|=)/.exec(s.slice(i));
      if (cmp) {
        if (cmp[1] === '=>' || cmp[1] === '=<') err('#ОШИБКА', 'Знак «' + cmp[1] + '» записан наоборот. Правильно: «' + cmp[1][1] + '=».');
        t.push({ k: 'op', v: cmp[1] }); i += cmp[1].length; continue;
      }
      if ('+-*/^();&'.indexOf(ch) >= 0) { t.push({ k: 'op', v: ch }); i++; continue; }
      if (ch === ',') { t.push({ k: 'op', v: ',' }); i++; continue; }
      err('#ОШИБКА', 'Непонятный символ «' + ch + '».');
    }
    return t;
  }

  function evaluate(formula, getCell) {
    var src = String(formula).trim();
    if (src[0] !== '=') err('#ОШИБКА', 'Формула в Excel начинается со знака «=».');
    var tk = tokenize(src.slice(1)), p = 0, used = {};
    if (!tk.length) err('#ОШИБКА', 'После «=» ничего нет.');
    function peek() { return tk[p]; }
    function eat(v) { var x = tk[p]; if (!x || x.v !== v) err('#ОШИБКА', v === ')' ? 'Не хватает закрывающей скобки «)».' : 'Ожидался символ «' + v + '».'); p++; }
    function num(v) {
      if (v === true) return 1; if (v === false) return 0;
      if (v && v.range) err('#ЗНАЧ!', 'Диапазон нельзя использовать как одно число.');
      if (v === '' || v === null || v === undefined) return 0;
      if (typeof v === 'string') { var f = parseFloat(v.replace(',', '.')); if (isNaN(f)) err('#ЗНАЧ!', 'В вычислении участвует текст «' + v + '».'); return f; }
      return v;
    }
    function cellVal(c, r) { return getCell(c, r); }
    function rangeVals(rg) { var out = []; var c1 = Math.min(rg.c1, rg.c2), c2 = Math.max(rg.c1, rg.c2), r1 = Math.min(rg.r1, rg.r2), r2 = Math.max(rg.r1, rg.r2);
      for (var r = r1; r <= r2; r++) for (var c = c1; c <= c2; c++) out.push(cellVal(c, r)); return { range: true, vals: out, h: r2 - r1 + 1, w: c2 - c1 + 1 }; }
    function primary() {
      var x = peek(); if (!x) err('#ОШИБКА', 'Формула оборвалась.');
      if (x.k === 'op' && x.v === '-') { p++; return -num(power()); }
      if (x.k === 'op' && x.v === '+') { p++; return num(power()); }
      if (x.k === 'num') { p++; return x.v; }
      if (x.k === 'str') { p++; return x.v; }
      if (x.k === 'ref') { p++; return cellVal(x.c, x.r); }
      if (x.k === 'range') { p++; return rangeVals(x); }
      if (x.k === 'badref') err('#ИМЯ?', 'Адрес «' + x.v + '» набран русскими буквами. Адреса ячеек пишутся латиницей — переключи раскладку на английскую (EN).');
      if (x.k === 'name' && (x.v === 'ИСТИНА' || x.v === 'TRUE') && !(tk[p + 1] && tk[p + 1].v === '(')) { p++; return true; }
      if (x.k === 'name' && (x.v === 'ЛОЖЬ' || x.v === 'FALSE') && !(tk[p + 1] && tk[p + 1].v === '(')) { p++; return false; }
      if (x.k === 'op' && x.v === '(') { p++; var v = expr(); eat(')'); return v; }
      if (x.k === 'name') {
        p++; var f = FN_ALIAS[x.v];
        if (!peek() || peek().v !== '(') err('#ИМЯ?', f ? 'После имени функции нужна скобка «(».' : 'Excel не знает имени «' + x.raw + '». Если это текст — возьми его в кавычки: "' + x.raw + '".');
        if (!f) err('#ИМЯ?', 'Функции «' + x.v + '» здесь нет. Проверь название.');
        used[f] = true; p++;
        var args = [];
        if (peek() && peek().v === ')') { p++; }
        else {
          while (true) {
            args.push(expr());
            var n = peek(); if (!n) err('#ОШИБКА', 'Не хватает закрывающей скобки «)».');
            if (n.v === ';') { p++; continue; }
            if (n.v === ',') err('#ОШИБКА', 'Аргументы функции в русском Excel разделяются точкой с запятой «;», а не запятой.');
            eat(')'); break;
          }
        }
        return callFn(f, args);
      }
      if (x.v === ',') err('#ОШИБКА', 'Запятая здесь лишняя: в русском Excel аргументы разделяются «;».');
      err('#ОШИБКА', 'Лишний символ «' + x.v + '».');
    }
    function power() { var b = primary(); while (peek() && peek().v === '^') { p++; var e = primary(); b = Math.pow(num(b), num(e)); } return b; }
    function term() { var a = power(); while (peek() && (peek().v === '*' || peek().v === '/')) { var o = tk[p++].v; var b = power(); if (o === '*') a = num(a) * num(b); else { if (num(b) === 0) err('#ДЕЛ/0!', 'Деление на ноль.'); a = num(a) / num(b); } } return a; }
    function concat() { var a = sum(); while (peek() && peek().v === '&') { p++; var b = sum(); a = txt(a) + txt(b); } return a; }
    function txt(v) { if (v === true) return 'ИСТИНА'; if (v === false) return 'ЛОЖЬ'; if (typeof v === 'number') return String(v).replace('.', ','); if (v && v.range) err('#ЗНАЧ!', 'Диапазон нельзя склеить с текстом.'); return v === undefined || v === null ? '' : String(v); }
    function cmpv(a, o, b) {
      if (a && a.range || b && b.range) err('#ЗНАЧ!', 'В сравнении участвует целый диапазон — нужна одна ячейка.');
      if (a === undefined || a === null) a = typeof b === 'string' ? '' : 0;
      if (b === undefined || b === null) b = typeof a === 'string' ? '' : 0;
      var ra = typeof a === 'number' ? 1 : typeof a === 'string' ? 2 : 3, rb = typeof b === 'number' ? 1 : typeof b === 'string' ? 2 : 3, c;
      if (ra !== rb) c = ra < rb ? -1 : 1;
      else if (ra === 2) { var x = a.toLowerCase(), y = b.toLowerCase(); c = x < y ? -1 : x > y ? 1 : 0; }
      else { var nx = +a, ny = +b; c = nx < ny ? -1 : nx > ny ? 1 : 0; }
      return o === '=' ? c === 0 : o === '<>' ? c !== 0 : o === '<' ? c < 0 : o === '>' ? c > 0 : o === '<=' ? c <= 0 : c >= 0;
    }
    function expr() { var a = concat(); while (peek() && ['=', '<>', '<', '>', '<=', '>='].indexOf(peek().v) >= 0) { var o = tk[p++].v; var b = concat(); a = cmpv(a, o, b); } return a; }
    function sum() { var a = term(); while (peek() && (peek().v === '+' || peek().v === '-')) { var o = tk[p++].v; var b = term(); a = o === '+' ? num(a) + num(b) : num(a) - num(b); } return a; }
    function bool(v) {
      if (typeof v === 'boolean') return v; if (typeof v === 'number') return v !== 0;
      if (v === undefined || v === null || v === '') return false;
      if (v && v.range) err('#ЗНАЧ!', 'Нужно одно логическое значение, а указан диапазон.');
      var u = String(v).toUpperCase(); if (u === 'ИСТИНА' || u === 'TRUE') return true; if (u === 'ЛОЖЬ' || u === 'FALSE') return false;
      err('#ЗНАЧ!', 'Текст «' + v + '» нельзя использовать как условие. Условие — это сравнение, например B2>=5.');
    }
    function crit(c) {
      if (typeof c === 'number') return function (v) { return num0(v) === c; };
      var m = /^(<=|>=|<>|<|>|=)?(.*)$/.exec(String(c)); var op = m[1] || '=', rhs = m[2].trim();
      var rn = parseFloat(rhs.replace(',', '.')), isN = rhs !== '' && !isNaN(rn) && /^-?\d+([.,]\d+)?$/.test(rhs);
      return function (v) {
        if (isN) { if (typeof v !== 'number') return op === '<>'; var d = v;
          return op === '=' ? d === rn : op === '<>' ? d !== rn : op === '<' ? d < rn : op === '>' ? d > rn : op === '<=' ? d <= rn : d >= rn; }
        var a = String(v === undefined || v === null ? '' : v).toLowerCase(), b = rhs.toLowerCase();
        return op === '<>' ? a !== b : a === b;
      };
    }
    function num0(v) { return typeof v === 'number' ? v : NaN; }
    function callFn(f, a) {
      if (f === 'СУММ') { if (!a.length) err('#ОШИБКА', 'СУММ нужен хотя бы один аргумент.'); var s = 0;
        a.forEach(function (x) { if (x && x.range) x.vals.forEach(function (v) { if (typeof v === 'number') s += v; }); else s += num(x); }); return s; }
      if (f === 'СРЗНАЧ' || f === 'МАКС' || f === 'МИН') {
        if (!a.length) err('#ОШИБКА', f + ' нужен хотя бы один аргумент, например ' + f + '(B2:B7).');
        var ns = []; a.forEach(function (x) { if (x && x.range) x.vals.forEach(function (v) { if (typeof v === 'number') ns.push(v); }); else ns.push(num(x)); });
        if (f === 'СРЗНАЧ') { if (!ns.length) err('#ДЕЛ/0!', 'В диапазоне нет ни одного числа — среднее найти нельзя.'); return ns.reduce(function (p, q) { return p + q; }, 0) / ns.length; }
        if (!ns.length) return 0;
        return f === 'МАКС' ? Math.max.apply(null, ns) : Math.min.apply(null, ns);
      }
      if (f === 'ABS') { if (a.length !== 1) err('#ОШИБКА', 'У ABS ровно один аргумент: =ABS(число).'); return Math.abs(num(a[0])); }
      if (f === 'КОРЕНЬ') { if (a.length !== 1) err('#ОШИБКА', 'У КОРЕНЬ ровно один аргумент: =КОРЕНЬ(число).'); var v = num(a[0]); if (v < 0) err('#ЧИСЛО!', 'Корень из отрицательного числа не извлекается.'); return Math.sqrt(v); }
      if (f === 'СТЕПЕНЬ') { if (a.length !== 2) err('#ОШИБКА', 'У СТЕПЕНЬ два аргумента: =СТЕПЕНЬ(число; показатель).'); return Math.pow(num(a[0]), num(a[1])); }
      if (f === 'ЕСЛИ') {
        if (a.length < 1 || a.length > 3) err('#ОШИБКА', 'ЕСЛИ(лог_выражение; [значение_если_истина]; [значение_если_ложь]) — не больше трёх аргументов.');
        var cnd = bool(a[0]);
        if (cnd) return a.length >= 2 ? (a[1] === undefined ? 0 : a[1]) : true;
        return a.length >= 3 ? (a[2] === undefined ? 0 : a[2]) : false;
      }
      if (f === 'И' || f === 'ИЛИ') {
        if (!a.length) err('#ОШИБКА', f + ' нужен хотя бы один аргумент.');
        var vals = []; a.forEach(function (x) { if (x && x.range) x.vals.forEach(function (v) { if (typeof v === 'boolean' || typeof v === 'number') vals.push(bool(v)); }); else vals.push(bool(x)); });
        return f === 'И' ? vals.every(Boolean) : vals.some(Boolean);
      }
      if (f === 'НЕ') { if (a.length !== 1) err('#ОШИБКА', 'У НЕ ровно один аргумент: =НЕ(логическое_значение).'); return !bool(a[0]); }
      if (f === 'СУММЕСЛИ') {
        if (a.length < 2 || a.length > 3) err('#ОШИБКА', 'СУММЕСЛИ(диапазон; условие; [диапазон_суммирования]).');
        if (!a[0] || !a[0].range) err('#ЗНАЧ!', 'Первый аргумент СУММЕСЛИ — диапазон, где проверяется условие.');
        var sr = a.length === 3 ? a[2] : a[0]; if (!sr || !sr.range) err('#ЗНАЧ!', 'Третий аргумент СУММЕСЛИ — диапазон чисел.');
        if (sr.vals.length !== a[0].vals.length) err('#ЗНАЧ!', 'Диапазоны условия и суммирования разного размера.');
        var t = crit(a[1]), s2 = 0; a[0].vals.forEach(function (v, i) { if (t(v) && typeof sr.vals[i] === 'number') s2 += sr.vals[i]; }); return s2;
      }
    }
    var res = expr();
    if (p < tk.length) { var x = tk[p]; err('#ОШИБКА', x.v === ')' ? 'Лишняя закрывающая скобка.' : (x.v === ';' ? 'Точка с запятой стоит вне скобок функции.' : 'Лишний фрагмент в конце формулы.')); }
    if (res && res.range) err('#ЗНАЧ!', 'Результат — целый диапазон. Оберни его в функцию, например СУММ(...).');
    return { value: res, used: used };
  }
  function run(formula, getCell) {
    try { var r = evaluate(formula, getCell); return { ok: true, value: r.value, used: r.used }; }
    catch (e) { if (e instanceof XErr) return { ok: false, code: e.code, msg: e.msg, used: {} };
      if (e && e.code) return { ok: false, code: e.code, msg: 'Формула ссылается на ячейку с ошибкой ' + e.code + '.', used: {} }; return { ok: false, code: '#ОШИБКА', msg: 'Формулу не удалось разобрать.', used: {} }; }
  }
  function fmt(v, d) {
    if (v === true) return 'ИСТИНА'; if (v === false) return 'ЛОЖЬ';
    if (typeof v !== 'number') return v === undefined || v === null ? '' : String(v);
    if (d === undefined) { // «Общий» формат Excel: до 10 значащих цифр, без разделителей разрядов
      if (Math.abs(v) >= 1e11) return v.toExponential(5).replace('.', ',').replace('e+', 'E+');
      return String(parseFloat(v.toPrecision(10))).replace('.', ',');
    }
    var s = v.toFixed(d).replace('.', ','); var parts = s.split(',');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); return parts.join(',');
  }
  return { run: run, colName: colName, colNum: colNum, fmt: fmt };
})();

/* Имитация листа Excel: ячейки, строка формул, режимы Готово / Ввод / Правка / Укажите.
   Зависит от XL (engine.js).
   Как в Excel:
   - ввод прямо в ячейку (начни печатать) или в строке формул; F2 / двойной щелчок — правка;
   - Enter — ввод и переход вниз, Tab — вправо, Esc — отмена, Delete — очистка, стрелки — перемещение;
   - автодополнение имени функции (Tab / Enter / щелчок), подсказка аргументов;
   - незакрытые скобки дописываются автоматически при нажатии Enter;
   - имена функций и адреса приводятся к верхнему регистру;
   - адрес щелчком / диапазон протягиванием, стрелки в режиме «Укажите» (Shift — расширить диапазон);
   - цветная подсветка ссылок, маркер автозаполнения, выделение диапазона со строкой состояния (Сумма, Среднее, Количество);
   - синтаксическая ошибка — окно «Проблема с формулой», формула не вводится; Ctrl+Z — отмена. */
var XL_FUNCS = [
  { n: 'ABS', d: 'Возвращает модуль числа (число без знака).', a: ['число'] },
  { n: 'КОРЕНЬ', d: 'Возвращает положительное значение квадратного корня.', a: ['число'] },
  { n: 'СТЕПЕНЬ', d: 'Возвращает результат возведения числа в степень.', a: ['число', 'степень'] },
  { n: 'СУММ', d: 'Суммирует аргументы.', a: ['число1', '[число2]', '...'] },
  { n: 'СРЗНАЧ', d: 'Возвращает среднее (арифметическое) аргументов.', a: ['число1', '[число2]', '...'] },
  { n: 'МАКС', d: 'Возвращает наибольшее значение из списка аргументов.', a: ['число1', '[число2]', '...'] },
  { n: 'МИН', d: 'Возвращает наименьшее значение из списка аргументов.', a: ['число1', '[число2]', '...'] },
  { n: 'СУММЕСЛИ', d: 'Суммирует ячейки, удовлетворяющие заданному условию.', a: ['диапазон', 'критерий', '[диапазон_суммирования]'] },
  { n: 'ЕСЛИ', d: 'Проверяет, выполняется ли условие, и возвращает одно значение, если оно выполняется, и другое — если нет.', a: ['лог_выражение', '[значение_если_истина]', '[значение_если_ложь]'] },
  { n: 'И', d: 'Возвращает ИСТИНА, если все аргументы имеют значение ИСТИНА.', a: ['логическое_значение1', '[логическое_значение2]', '...'] },
  { n: 'ИЛИ', d: 'Возвращает ИСТИНА, если хотя бы один из аргументов имеет значение ИСТИНА.', a: ['логическое_значение1', '[логическое_значение2]', '...'] },
  { n: 'НЕ', d: 'Изменяет значение ЛОЖЬ на ИСТИНА, а ИСТИНА на ЛОЖЬ.', a: ['логическое_значение'] }
];
XL_FUNCS.sort(function (a, b) { return a.n < b.n ? -1 : 1; });
var XL_ALIAS = { SQRT: 'КОРЕНЬ', POWER: 'СТЕПЕНЬ', SUM: 'СУММ', SUMIF: 'СУММЕСЛИ', IF: 'ЕСЛИ', AND: 'И', OR: 'ИЛИ', NOT: 'НЕ', AVERAGE: 'СРЗНАЧ', MAX: 'МАКС', MIN: 'МИН' };
var XL_REF_COLORS = ['#2f5597', '#c00000', '#7030a0', '#00a050', '#d36b00', '#0097a7'];

function XLGrid(root, opt) {
  var self = this;
  this.opt = opt; this.cols = opt.cols; this.rows = opt.rows;
  this.raw = {}; this.fmt = opt.fmt || {}; this.styles = opt.styles || {};
  this.editable = opt.editable || {};
  Object.keys(opt.data || {}).forEach(function (k) { self.raw[k] = opt.data[k]; });
  this.sel = opt.select || 'A1'; this.range = null;
  this.mode = 'ready'; this.ed = null; this.enterMode = false;
  this.refSpan = null; this.drag = null; this.point = null; this.anchor = null;
  this.acIdx = 0; this.acItems = []; this.undo = [];
  root.innerHTML = ''; root.classList.add('xl'); root.tabIndex = 0; this.root = root;

  var bar = document.createElement('div'); bar.className = 'xl-bar';
  bar.innerHTML = '<div class="xl-name"></div><div class="xl-btns"><span class="xl-x" title="Отмена">✕</span><span class="xl-v" title="Ввод">✓</span><span class="xl-fx">fx</span></div><div class="xl-inwrap"><input class="xl-input" spellcheck="false" autocomplete="off"></div>';
  root.appendChild(bar);
  this.nameBox = bar.querySelector('.xl-name'); this.input = bar.querySelector('.xl-input');
  var wrap = document.createElement('div'); wrap.className = 'xl-wrap'; root.appendChild(wrap); this.wrap = wrap;
  var tbl = document.createElement('table'); tbl.className = 'xl-grid'; wrap.appendChild(tbl);
  var h = '<thead><tr><th class="xl-corner"></th>';
  for (var c = 1; c <= this.cols; c++) h += '<th class="xl-ch" data-c="' + c + '" style="' + (opt.widths && opt.widths[c - 1] ? 'width:' + opt.widths[c - 1] + 'px' : '') + '">' + XL.colName(c) + '</th>';
  h += '</tr></thead><tbody>';
  for (var r = 1; r <= this.rows; r++) {
    h += '<tr><th class="xl-rh" data-r="' + r + '">' + r + '</th>';
    for (c = 1; c <= this.cols; c++) { var a = XL.colName(c) + r; h += '<td data-a="' + a + '" class="' + (this.styles[a] || '') + (this.editable[a] ? ' xl-edit' : '') + '"></td>'; }
    h += '</tr>';
  }
  tbl.innerHTML = h + '</tbody>';
  this.tbl = tbl;
  // редактор в ячейке, маркер автозаполнения, всплывающие подсказки, окно сообщения, строка состояния
  this.cellEd = document.createElement('input'); this.cellEd.className = 'xl-celled'; this.cellEd.spellcheck = false; this.cellEd.autocomplete = 'off'; wrap.appendChild(this.cellEd);
  this.handle = document.createElement('div'); this.handle.className = 'xl-handle'; this.handle.title = 'Маркер заполнения: потяни вниз или вправо'; wrap.appendChild(this.handle);
  this.ac = document.createElement('div'); this.ac.className = 'xl-ac'; root.appendChild(this.ac);
  this.tip = document.createElement('div'); this.tip.className = 'xl-tip'; root.appendChild(this.tip);
  this.box = document.createElement('div'); this.box.className = 'xl-box'; root.appendChild(this.box);
  this.status = document.createElement('div'); this.status.className = 'xl-status'; root.appendChild(this.status);
  this.tip.addEventListener('mousedown', function (e) {
    var it = e.target.closest('.xl-tip-a'); e.preventDefault(); if (!it || !self.tipFn || self.mode !== 'edit') return;
    var ed = self.activeEd(), v = ed.value, j = +it.getAttribute('data-j'), i = self.tipFn.start, depth = 0, q = false, arg = 0, s = i;
    for (; i <= v.length; i++) {
      var ch = v[i];
      if (ch === '"') q = !q; if (q) continue;
      if (ch === '(') depth++;
      else if ((ch === ')' && depth === 0) || i === v.length || (ch === ';' && depth === 0)) { if (arg === j) { ed.focus(); try { ed.setSelectionRange(s, i); } catch (x) { } self.refSpan = null; self.update(); return; } if (ch !== ';') return; arg++; s = i + 1; }
      else if (ch === ')') depth--;
    }
  });

  // ---------- мышь ----------
  tbl.addEventListener('mousedown', function (e) {
    var td = e.target.closest('td'); if (!td || e.button !== 0) return;
    var a = td.getAttribute('data-a');
    if (self.mode === 'edit' && self.canPoint()) {
      e.preventDefault(); self.drag = { kind: 'ref', from: a, to: a }; self.insertRef(a); self.point = a; self.anchor = null; self.ants(a, a); return;
    }
    if (self.mode === 'edit') { if (!self.commit(false)) { e.preventDefault(); return; } }
    e.preventDefault(); self.focusRoot();
    if (e.shiftKey) { self.setRange(self.sel, a); return; }
    self.select(a); self.drag = { kind: 'sel', from: a, to: a };
  });
  tbl.addEventListener('dblclick', function (e) { var td = e.target.closest('td'); if (!td) return; self.select(td.getAttribute('data-a')); self.startEdit(null, 'cell', false); });
  tbl.addEventListener('mouseover', function (e) {
    if (!self.drag || !(e.buttons & 1)) return;
    var td = e.target.closest('td'); if (!td) return;
    var a = td.getAttribute('data-a'); if (a === self.drag.to) return;
    self.drag.to = a;
    if (self.drag.kind === 'ref') { self.insertRef(self.rangeRef(self.drag.from, a)); self.point = a; self.anchor = self.drag.from === a ? null : self.drag.from; self.ants(self.drag.from, a); }
    else if (self.drag.kind === 'sel') self.setRange(self.drag.from, a);
    else if (self.drag.kind === 'fill') self.showFill(a);
  });
  this.handle.addEventListener('mousedown', function (e) { e.preventDefault(); e.stopPropagation(); self.drag = { kind: 'fill', from: self.sel, to: self.sel }; });
  this._up = function () {
    if (!self.drag) return; var d = self.drag; self.drag = null;
    if (d.kind === 'ref') self.activeEd().focus();
    if (d.kind === 'fill') self.doFill(d.to);
  };
  document.addEventListener('mouseup', this._up);
  bar.querySelector('.xl-v').addEventListener('mousedown', function (e) { e.preventDefault(); if (self.mode === 'edit') self.commit(false); });
  bar.querySelector('.xl-x').addEventListener('mousedown', function (e) { e.preventDefault(); if (self.mode === 'edit') self.cancel(); });
  this.input.addEventListener('mousedown', function () {
    if (self.mode !== 'edit') { if (!self.editable[self.sel]) return; self.startEdit(null, 'bar', false, true); }
    else if (self.ed !== 'bar') { self.ed = 'bar'; self.cellEd.value = self.input.value; }
  });

  // ---------- клавиатура: режим «Готово» ----------
  root.addEventListener('keydown', function (e) {
    if (e.target !== root) return;
    var k = e.key, handled = true;
    if (self.box.classList.contains('on')) { if (k === 'Enter' || k === 'Escape') self.hideBox(); e.preventDefault(); e.stopPropagation(); return; }
    var CA = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'я' || k === 'Z' || k === 'Я')) self.doUndo();
    else if ((e.ctrlKey || e.metaKey) && CA[k]) self.jumpSel(CA[k][0], CA[k][1], e.shiftKey);
    else if ((e.ctrlKey || e.metaKey) && k === 'Home') self.select('A1');
    else if (e.altKey && (k === '=' || e.code === 'Equal')) self.autoSum('СУММ');
    else if (k === 'Home') self.select('A' + self.parse(self.sel).r);
    else if (k === 'ArrowUp') self.moveSel(0, -1, e.shiftKey);
    else if (k === 'ArrowDown' || k === 'Enter') self.moveSel(0, k === 'Enter' && e.shiftKey ? -1 : 1, k !== 'Enter' && e.shiftKey);
    else if (k === 'ArrowLeft') self.moveSel(-1, 0, e.shiftKey);
    else if (k === 'ArrowRight' || k === 'Tab') self.moveSel(k === 'Tab' && e.shiftKey ? -1 : 1, 0, k !== 'Tab' && e.shiftKey);
    else if (k === 'F2') self.startEdit(null, 'cell', false);
    else if (k === 'Delete') self.clearSel();
    else if (k === 'Backspace') self.startEdit('', 'cell', true);
    else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) self.startEdit(k, 'cell', true);
    else handled = false;
    if (handled) { e.preventDefault(); e.stopPropagation(); }
  });

  // ---------- клавиатура: режимы «Ввод» / «Правка» ----------
  [this.input, this.cellEd].forEach(function (inp) {
    inp.addEventListener('keydown', function (e) {
      e.stopPropagation();
      if (self.mode !== 'edit') return;
      var k = e.key, open = self.ac.classList.contains('on');
      if (self.box.classList.contains('on')) { e.preventDefault(); if (k === 'Enter' || k === 'Escape') { self.hideBox(); inp.focus(); } return; }
      if (open && (k === 'ArrowDown' || k === 'ArrowUp')) { e.preventDefault(); self.acIdx = (self.acIdx + (k === 'ArrowDown' ? 1 : self.acItems.length - 1)) % self.acItems.length; self.drawAc(); return; }
      if (open && k === 'Tab') { e.preventDefault(); self.acceptAc(self.acIdx); return; }
      if (k === 'Enter') self.hideAc();
      if (open && k === 'Escape') { e.preventDefault(); self.hideAc(); return; }
      if (k === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (self.commit(false)) self.focusRoot(); return; }
      if (k === 'Enter') { e.preventDefault(); if (self.commit(false)) self.moveSel(0, e.shiftKey ? -1 : 1); return; }
      if (k === 'F4') { e.preventDefault(); self.cycleAbs(); return; }
      if (k === 'Tab') { e.preventDefault(); if (self.commit(false)) self.moveSel(e.shiftKey ? -1 : 1, 0); return; }
      if (k === 'Escape') { e.preventDefault(); self.cancel(); return; }
      if (k === 'F2') { e.preventDefault(); self.enterMode = !self.enterMode; self.refSpan = null; self.updStatus(); return; }
      var arrows = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
      if (arrows[k] && self.ed === 'cell' && self.enterMode) {
        e.preventDefault();
        if (self.canPoint()) { self.pointMove(arrows[k][0], arrows[k][1], e.shiftKey, e.ctrlKey || e.metaKey); return; }
        if (self.commit(false)) self.moveSel(arrows[k][0], arrows[k][1]);
        return;
      }
    });
    inp.addEventListener('input', function () {
      if (self.mode !== 'edit') return;
      var other = inp === self.input ? self.cellEd : self.input; other.value = inp.value;
      self.refSpan = null; self.point = null; self.hideAnts(); self.clearPoint(); self.sizeEd(); self.update();
    });
    inp.addEventListener('keyup', function (e) { if (/^(Arrow|Home|End)/.test(e.key) && self.mode === 'edit') self.update(); });
    inp.addEventListener('click', function () { if (self.mode === 'edit') { self.refSpan = null; self.update(); } });
  });
  this.ac.addEventListener('mousedown', function (e) { var it = e.target.closest('.xl-ac-it'); if (!it) return; e.preventDefault(); self.acceptAc(+it.getAttribute('data-i')); });
  this.box.addEventListener('mousedown', function (e) { if (e.target.closest('.xl-box-ok')) { e.preventDefault(); self.hideBox(); if (self.mode === 'edit') self.activeEd().focus(); else self.focusRoot(); } });

  this.input.readOnly = true; this.render(); this.select(this.sel);
}

XLGrid.prototype.focusRoot = function () { try { this.root.focus({ preventScroll: true }); } catch (e) { this.root.focus(); } };
/* ---------- данные и вычисления ---------- */
XLGrid.prototype.get = function (a) { return this.raw[a]; };
XLGrid.prototype.value = function (a, stack) {
  var v = this.raw[a]; stack = stack || {};
  if (typeof v === 'string' && v[0] === '=') {
    if (stack[a]) return { err: '#ЦИКЛ!' };
    stack[a] = true; var self = this;
    var res = XL.run(v, function (c, r) { var x = self.value(XL.colName(c) + r, stack); if (x && x.err) throw { code: x.err }; return x; });
    delete stack[a];
    return res.ok ? res.value : { err: res.code, msg: res.msg };
  }
  return v;
};
XLGrid.prototype.render = function () {
  var self = this;
  Array.prototype.forEach.call(this.tbl.querySelectorAll('td'), function (td) {
    var a = td.getAttribute('data-a'), v; try { v = self.value(a); } catch (e) { v = { err: e.code || '#ОШИБКА' }; }
    var isF = typeof self.raw[a] === 'string' && self.raw[a][0] === '=';
    td.classList.toggle('xl-err', !!(v && v.err));
    td.classList.toggle('xl-num', typeof v === 'number');
    td.classList.toggle('xl-bool', typeof v === 'boolean');
    td.classList.toggle('xl-f', isF);
    td.textContent = v && v.err ? v.err : XL.fmt(v, self.fmt[a]);
    /* «Общий» формат, как в Excel: дробь округляется до числа знаков, которое помещается в ширину столбца */
    if (typeof v === 'number' && self.fmt[a] === undefined && v % 1 !== 0) {
      var cw = (self.opt.widths && self.opt.widths[XL.colNum(a.replace(/\d+/, '')) - 1]) || 72, room = Math.max(3, Math.floor((cw - 14) / 8.8)), t = td.textContent, d = 9;
      while (t.length > room && d > 0) { d--; t = String(parseFloat(v.toFixed(d))).replace('.', ','); }
      td.textContent = t;
    }
  });
};
XLGrid.prototype.rawText = function (a) {
  var raw = this.raw[a];
  return raw === undefined || raw === null ? '' : (typeof raw === 'number' ? String(raw).replace('.', ',') : raw);
};
XLGrid.prototype.check = function (a) {
  var self = this, v = this.raw[a];
  return XL.run(v, function (c, r) { var x = self.value(XL.colName(c) + r); if (x && x.err) throw { code: x.err }; return x; });
};
XLGrid.prototype.set = function (a, v) { if (this.mode === 'edit') this.endEdit(); this.raw[a] = v; this.render(); if (this.sel === a) this.select(a); };
XLGrid.prototype.shiftFormula = function (f, dc, dr) {
  var out = '', q = false;
  for (var i = 0; i < f.length;) {
    var ch = f[i];
    if (ch === '"') { q = !q; out += ch; i++; continue; }
    if (!q) {
      var m = /^(\$?)([A-Z]{1,2})(\$?)(\d+)/.exec(f.slice(i)), prev = f[i - 1] || '';
      if (m && !/[A-Za-zА-Яа-яЁё0-9_]/.test(prev) && !/^[(A-Za-zА-Яа-яЁё]/.test(f.slice(i + m[0].length))) {
        var c = XL.colNum(m[2]), r = +m[4];
        out += m[1] + (m[1] ? m[2] : XL.colName(Math.max(1, c + dc))) + m[3] + (m[3] ? m[4] : Math.max(1, r + dr));
        i += m[0].length; continue;
      }
    }
    out += ch; i++;
  }
  return out;
};
XLGrid.prototype.fillDown = function (fromA, toRow) {
  var m = /^([A-Z]+)(\d+)$/.exec(fromA), col = m[1], r0 = +m[2], f = this.raw[fromA];
  for (var r = r0 + 1; r <= toRow; r++) this.raw[col + r] = typeof f === 'string' && f[0] === '=' ? this.shiftFormula(f, 0, r - r0) : f;
  this.render(); this.placeHandle();
};

/* ---------- выделение ---------- */
XLGrid.prototype.td = function (a) { return this.tbl.querySelector('td[data-a="' + a + '"]'); };
XLGrid.prototype.parse = function (a) { var m = /^([A-Z]+)(\d+)$/.exec(a); return { c: XL.colNum(m[1]), r: +m[2] }; };
XLGrid.prototype.addr = function (c, r) { return XL.colName(c) + r; };
XLGrid.prototype.select = function (a, keepRange) {
  var old = this.tbl.querySelector('td.xl-sel'); if (old) old.classList.remove('xl-sel');
  var td = this.td(a); if (!td) return;
  td.classList.add('xl-sel'); this.sel = a;
  if (!keepRange) this.clearRange();
  this.nameBox.textContent = a;
  this.input.value = this.rawText(a);
  this.input.classList.toggle('xl-ro', !this.editable[a]);
  var p = this.parse(a);
  Array.prototype.forEach.call(this.tbl.querySelectorAll('th.on'), function (t) { t.classList.remove('on'); });
  var ch = this.tbl.querySelector('th[data-c="' + p.c + '"]'), rh = this.tbl.querySelector('th[data-r="' + p.r + '"]');
  if (ch) ch.classList.add('on'); if (rh) rh.classList.add('on');
  this.refSpan = null; this.hideAc(); this.hideTip(); this.paintRefs(); this.placeHandle(); this.updStatus();
  if (td.scrollIntoView && this.wrap.scrollHeight > this.wrap.clientHeight) td.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  if (this.opt.onSelect) this.opt.onSelect(a);
};
XLGrid.prototype.moveSel = function (dc, dr, extend) {
  var base = extend && this.range ? this.range.to : this.sel, p = this.parse(base);
  var c = Math.min(this.cols, Math.max(1, p.c + dc)), r = Math.min(this.rows, Math.max(1, p.r + dr));
  if (extend) { this.setRange(this.range ? this.range.from : this.sel, this.addr(c, r)); return; }
  this.select(this.addr(c, r)); this.focusRoot();
};
XLGrid.prototype.clearRange = function () {
  Array.prototype.forEach.call(this.tbl.querySelectorAll('td.xl-rsel'), function (t) { t.classList.remove('xl-rsel'); });
  this.range = null;
};
XLGrid.prototype.setRange = function (from, to) {
  if (from !== this.sel) this.select(from);
  this.clearRange();
  if (from === to) { this.updStatus(); return; }
  this.range = { from: from, to: to };
  var a = this.parse(from), b = this.parse(to);
  for (var r = Math.min(a.r, b.r); r <= Math.max(a.r, b.r); r++) for (var c = Math.min(a.c, b.c); c <= Math.max(a.c, b.c); c++) { var t = this.td(this.addr(c, r)); if (t) t.classList.add('xl-rsel'); }
  this.nameBox.textContent = from; this.placeHandle(); this.updStatus();
};
XLGrid.prototype.rangeCells = function () {
  if (!this.range) return [this.sel];
  var a = this.parse(this.range.from), b = this.parse(this.range.to), out = [];
  for (var r = Math.min(a.r, b.r); r <= Math.max(a.r, b.r); r++) for (var c = Math.min(a.c, b.c); c <= Math.max(a.c, b.c); c++) out.push(this.addr(c, r));
  return out;
};
XLGrid.prototype.clearSel = function () {
  var self = this, cells = this.rangeCells().filter(function (a) { return self.editable[a] && self.raw[a] !== undefined; });
  if (!this.rangeCells().some(function (a) { return self.editable[a]; })) { this.protectedMsg(); return; }
  if (!cells.length) return;
  this.pushUndo(cells); cells.forEach(function (a) { delete self.raw[a]; });
  this.render(); this.select(this.sel, true); if (this.range) this.setRange(this.range.from, this.range.to);
  if (this.opt.onCommit) this.opt.onCommit(this.sel, undefined, null);
};

/* ---------- ввод и правка ---------- */
XLGrid.prototype.activeEd = function () { return this.ed === 'bar' ? this.input : this.cellEd; };
XLGrid.prototype.startEdit = function (text, where, enterMode, keepCaret) {
  if (!this.editable[this.sel]) { this.protectedMsg(); return; }
  this.clearRange();
  this.mode = 'edit'; this.ed = where; this.enterMode = !!enterMode; this.refSpan = null; this.point = null;
  var v = text === null ? this.rawText(this.sel) : text;
  this.input.value = v; this.cellEd.value = v; this.input.readOnly = false;
  var td = this.td(this.sel);
  td.classList.add('xl-editing');
  this.cellEd.style.left = td.offsetLeft + 'px'; this.cellEd.style.top = td.offsetTop + 'px';
  this.cellEd.style.height = td.offsetHeight + 'px'; this.cellEd.dataset.minw = td.offsetWidth;
  this.cellEd.classList.add('on'); this.handle.classList.remove('on'); this.sizeEd();
  if (!keepCaret) { var ed = this.activeEd(); ed.focus(); var n = ed.value.length; try { ed.setSelectionRange(n, n); } catch (e) { } }
  this.update();
};
XLGrid.prototype.sizeEd = function () {
  var w = Math.max(+this.cellEd.dataset.minw || 80, (this.cellEd.value.length + 2) * 9.2);
  this.cellEd.style.width = Math.min(w, this.wrap.scrollWidth - this.cellEd.offsetLeft) + 'px';
};
XLGrid.prototype.endEdit = function () {
  this.hideAnts(); this.clearPoint();
  this.mode = 'ready'; this.ed = null; this.refSpan = null; this.point = null;
  this.cellEd.classList.remove('on'); this.input.readOnly = true;
  var t = this.tbl.querySelector('td.xl-editing'); if (t) t.classList.remove('xl-editing');
  this.hideAc(); this.hideTip(); this.clearPoint(); this.focusRoot();
};
XLGrid.prototype.cancel = function () { this.endEdit(); this.select(this.sel); };
XLGrid.prototype.isDirty = function () { return this.mode === 'edit'; };
XLGrid.prototype.normalize = function (t) {
  // автоматически закрыть скобки, привести имена функций и адреса к верхнему регистру
  var out = '', q = false, depth = 0;
  for (var i = 0; i < t.length;) {
    var ch = t[i];
    if (ch === '"') { q = !q; out += ch; i++; continue; }
    if (q) { out += ch; i++; continue; }
    var m = /^\$?[A-Za-zА-Яа-яЁё]+\$?\d*/.exec(t.slice(i));
    if (m && !/[A-Za-zА-Яа-яЁё0-9_]/.test(t[i - 1] || '')) {
      var w = m[0], next = t.slice(i + w.length).replace(/^\s+/, '').charAt(0);
      if (next === '(') w = w.toUpperCase().replace(/Ё/g, 'Е');
      else if (/^\$?[A-Za-z]{1,2}\$?\d+$/.test(w)) w = w.toUpperCase();
      else if (/^(истина|ложь)$/i.test(w)) w = w.toUpperCase();
      out += w; i += m[0].length; continue;
    }
    if (ch === '(') depth++; if (ch === ')') depth--;
    out += ch; i++;
  }
  if (!q) while (depth-- > 0) out += ')';
  return out;
};
XLGrid.prototype.commit = function (move) {
  var a = this.sel;
  if (this.mode !== 'edit') return true;
  var t = this.activeEd().value.trim(), v;
  if (t === '') v = undefined;
  else if (t[0] === '=') {
    v = this.normalize(t);
    var self = this, test = XL.run(v, function (c, r) { var x = self.value(XL.colName(c) + r); if (x && x.err) throw { code: x.err }; return x; });
    if (!test.ok && test.code === '#ОШИБКА') { this.showBox('Проблема с формулой', test.msg + '<br><span class="xl-box-sub">Исправьте формулу и снова нажмите Enter. Отменить ввод — Esc.</span>'); return false; }
  }
  else if (/^-?\d+([.,]\d+)?$/.test(t)) v = parseFloat(t.replace(',', '.'));
  else v = t;
  this.pushUndo([a]);
  if (v === undefined) delete this.raw[a]; else this.raw[a] = v;
  this.endEdit(); this.render(); this.select(a);
  var res = typeof v === 'string' && v[0] === '=' ? this.check(a) : null;
  if (this.opt.onCommit) this.opt.onCommit(a, v, res);
  return true;
};
XLGrid.prototype.pushUndo = function (cells) {
  var self = this, snap = {}; cells.forEach(function (a) { snap[a] = self.raw[a]; });
  this.undo.push(snap); if (this.undo.length > 50) this.undo.shift();
};
XLGrid.prototype.doUndo = function () {
  var snap = this.undo.pop(); if (!snap) return; var self = this, first;
  Object.keys(snap).forEach(function (a) { if (!first) first = a; if (snap[a] === undefined) delete self.raw[a]; else self.raw[a] = snap[a]; });
  this.render(); this.select(first);
  if (this.opt.onCommit) this.opt.onCommit(first, this.raw[first], null);
};
XLGrid.prototype.protectedMsg = function () {
  this.showBox('Ячейка защищена', 'Эту ячейку изменить нельзя. В задании заполняются только <b>жёлтые</b> ячейки.');
};
XLGrid.prototype.showBox = function (title, html) {
  this.box.innerHTML = '<div class="xl-box-t">' + title + '</div><div class="xl-box-b"><span class="xl-box-i">!</span><div>' + html + '</div></div><div class="xl-box-f"><button type="button" class="xl-box-ok">ОК</button></div>';
  this.box.classList.add('on'); this.hideAc();
};
XLGrid.prototype.hideBox = function () { this.box.classList.remove('on'); };

/* ---------- режим «Укажите»: ссылки мышью и стрелками ---------- */
XLGrid.prototype.inQuotes = function (s) { return ((s.match(/"/g) || []).length % 2) === 1; };
XLGrid.prototype.canPoint = function () {
  if (this.mode !== 'edit') return false;
  var ed = this.activeEd(), v = ed.value; if (v[0] !== '=') return false;
  var pos = ed.selectionStart;
  if (this.refSpan && (pos === this.refSpan.end || (pos === this.refSpan.start && ed.selectionEnd === this.refSpan.end))) return true;
  var before = v.slice(0, pos);
  if (this.inQuotes(before)) return false;
  var ch = before.replace(/\s+$/, '').slice(-1);
  return '=(;+-*/^:<>&'.indexOf(ch) >= 0;
};
XLGrid.prototype.insertRef = function (ref) {
  var ed = this.activeEd(), v = ed.value, s, e;
  if (this.refSpan) { s = this.refSpan.start; e = this.refSpan.end; } else { s = ed.selectionStart; e = ed.selectionEnd; }
  ed.value = v.slice(0, s) + ref + v.slice(e);
  (ed === this.input ? this.cellEd : this.input).value = ed.value;
  this.refSpan = { start: s, end: s + ref.length };
  ed.focus(); try { ed.setSelectionRange(this.refSpan.end, this.refSpan.end); } catch (x) { }
  this.sizeEd(); this.hideAc(); this.paintRefs(); this.showTip(); this.updStatus();
};
XLGrid.prototype.pointMove = function (dc, dr, extend, jump) {
  if (!this.refSpan) { this.point = null; this.anchor = null; }
  var base = this.point || this.sel, p = this.parse(base), q = jump ? this.edge(p.c, p.r, dc, dr) : { c: p.c + dc, r: p.r + dr };
  var c = Math.min(this.cols, Math.max(1, q.c)), r = Math.min(this.rows, Math.max(1, q.r)), a = this.addr(c, r);
  if (extend) { if (!this.anchor) this.anchor = base; } else this.anchor = null;
  this.point = a;
  this.insertRef(this.rangeRef(this.anchor || a, a));
  this.clearPoint(); var t = this.td(a); if (t) t.classList.add('xl-point');
  this.ants(this.anchor || a, a);
};
/* диапазон как в Excel: всегда «левая верхняя:правая нижняя» (B2:B7, а не B7:B2) */
XLGrid.prototype.rangeRef = function (x, y) {
  if (x === y) return x;
  var a = this.parse(x), b = this.parse(y);
  return this.addr(Math.min(a.c, b.c), Math.min(a.r, b.r)) + ':' + this.addr(Math.max(a.c, b.c), Math.max(a.r, b.r));
};
/* «бегущая» пунктирная рамка вокруг указываемого диапазона */
XLGrid.prototype.ants = function (x, y) {
  if (!this.antsEl) { this.antsEl = document.createElement('div'); this.antsEl.className = 'xl-ants'; this.wrap.appendChild(this.antsEl); }
  var a = this.parse(x), b = this.parse(y), t1 = this.td(this.addr(Math.min(a.c, b.c), Math.min(a.r, b.r))), t2 = this.td(this.addr(Math.max(a.c, b.c), Math.max(a.r, b.r)));
  if (!t1 || !t2) return this.hideAnts();
  var e = this.antsEl; e.style.left = (t1.offsetLeft - 1) + 'px'; e.style.top = (t1.offsetTop - 1) + 'px';
  e.style.width = (t2.offsetLeft + t2.offsetWidth - t1.offsetLeft + 1) + 'px'; e.style.height = (t2.offsetTop + t2.offsetHeight - t1.offsetTop + 1) + 'px';
  e.classList.add('on');
};
XLGrid.prototype.hideAnts = function () { if (this.antsEl) this.antsEl.classList.remove('on'); };
XLGrid.prototype.clearPoint = function () { Array.prototype.forEach.call(this.tbl.querySelectorAll('td.xl-point'), function (t) { t.classList.remove('xl-point'); }); };
/* Автосумма (Alt+= и кнопка Σ): формула с диапазоном чисел над ячейкой (или слева), диапазон выделен — его можно сразу заменить мышью или стрелками */
XLGrid.prototype.autoSum = function (fn) {
  if (this.mode === 'edit') { if (!this.commit(false)) return; }
  if (!this.editable[this.sel]) { this.protectedMsg(); return; }
  var p = this.parse(this.sel), self = this, num = function (c, r) { var v = self.value(self.addr(c, r)); return typeof v === 'number'; };
  var ref = '';
  if (p.r > 1 && num(p.c, p.r - 1)) { var r1 = p.r - 1; while (r1 > 1 && num(p.c, r1 - 1)) r1--; ref = this.rangeRef(this.addr(p.c, r1), this.addr(p.c, p.r - 1)); }
  else if (p.c > 1 && num(p.c - 1, p.r)) { var c1 = p.c - 1; while (c1 > 1 && num(c1 - 1, p.r)) c1--; ref = this.rangeRef(this.addr(c1, p.r), this.addr(p.c - 1, p.r)); }
  else if (p.r > 1) { var r2 = p.r - 1; while (r2 > 1 && !num(p.c, r2)) r2--; if (num(p.c, r2)) { var r3 = r2; while (r3 > 1 && num(p.c, r3 - 1)) r3--; ref = this.rangeRef(this.addr(p.c, r3), this.addr(p.c, r2)); } }
  var text = '=' + fn + '(' + ref + ')';
  this.startEdit(text, 'cell', true);
  var ed = this.activeEd(), st = fn.length + 2;
  this.refSpan = ref ? { start: st, end: st + ref.length } : null;
  try { ed.setSelectionRange(st, st + ref.length); } catch (e) { }
  if (ref) { var pr = ref.split(':'); this.point = pr[1] || pr[0]; this.anchor = pr[1] ? pr[0] : null; this.ants(pr[0], pr[1] || pr[0]); }
  this.update();
};
/* Ctrl + стрелка: к краю блока данных, как в Excel */
XLGrid.prototype.filled = function (c, r) { var v = this.raw[this.addr(c, r)]; return v !== undefined && v !== ''; };
XLGrid.prototype.edge = function (c, r, dc, dr) {
  var inb = function (x, y) { return x >= 1 && y >= 1 && x <= this.cols && y <= this.rows; }.bind(this);
  if (!inb(c + dc, r + dr)) return { c: c, r: r };
  if (this.filled(c, r) && this.filled(c + dc, r + dr)) { while (inb(c + dc, r + dr) && this.filled(c + dc, r + dr)) { c += dc; r += dr; } return { c: c, r: r }; }
  c += dc; r += dr; while (inb(c + dc, r + dr) && !this.filled(c, r)) { c += dc; r += dr; }
  return { c: c, r: r };
};
XLGrid.prototype.jumpSel = function (dc, dr, extend) {
  var base = extend && this.range ? this.range.to : this.sel, p = this.parse(base), q = this.edge(p.c, p.r, dc, dr), a = this.addr(q.c, q.r);
  if (extend) { this.setRange(this.range ? this.range.from : this.sel, a); return; }
  this.select(a); this.focusRoot();
};
/* F4: B2 → $B$2 → B$2 → $B2 → B2 для ссылки у курсора */
XLGrid.prototype.cycleAbs = function () {
  var ed = this.activeEd(), v = ed.value, pos = ed.selectionStart; if (v[0] !== '=') return;
  var re = /\$?[A-Za-z]{1,2}\$?\d+/g, m, hit = null;
  while ((m = re.exec(v))) { if (pos >= m.index && pos <= m.index + m[0].length) { hit = m; break; } }
  if (!hit) return;
  var x = /^(\$?)([A-Za-z]{1,2})(\$?)(\d+)$/.exec(hit[0]), st = (x[1] ? 2 : 0) + (x[3] ? 1 : 0), nx = { 0: 3, 3: 1, 1: 2, 2: 0 }[st];
  var ref = (nx & 2 ? '$' : '') + x[2].toUpperCase() + (nx & 1 ? '$' : '') + x[4];
  ed.value = v.slice(0, hit.index) + ref + v.slice(hit.index + hit[0].length);
  (ed === this.input ? this.cellEd : this.input).value = ed.value;
  var end = hit.index + ref.length; try { ed.setSelectionRange(end, end); } catch (e) { }
  this.refSpan = this.refSpan && this.refSpan.start === hit.index ? { start: hit.index, end: end } : null;
  this.sizeEd(); this.update();
};

/* ---------- маркер автозаполнения ---------- */
XLGrid.prototype.placeHandle = function () {
  var last = this.range ? this.range.to : this.sel, t = this.td(last);
  if (this.mode === 'edit' || this.range || !t || !this.editable[this.sel] || this.raw[this.sel] === undefined) { this.handle.classList.remove('on'); return; }
  var base = this.td(this.sel);
  this.handle.style.left = (base.offsetLeft + base.offsetWidth - 4) + 'px';
  this.handle.style.top = (base.offsetTop + base.offsetHeight - 4) + 'px';
  this.handle.classList.add('on');
};
XLGrid.prototype.fillTargets = function (to) {
  var a = this.parse(this.sel), b = this.parse(to), out = [];
  if (b.r !== a.r && Math.abs(b.r - a.r) >= Math.abs(b.c - a.c)) { for (var r = Math.min(a.r, b.r); r <= Math.max(a.r, b.r); r++) if (r !== a.r) out.push({ a: this.addr(a.c, r), dc: 0, dr: r - a.r }); }
  else if (b.c !== a.c) { for (var c = Math.min(a.c, b.c); c <= Math.max(a.c, b.c); c++) if (c !== a.c) out.push({ a: this.addr(c, a.r), dc: c - a.c, dr: 0 }); }
  return out;
};
XLGrid.prototype.showFill = function (to) {
  Array.prototype.forEach.call(this.tbl.querySelectorAll('td.xl-fill'), function (t) { t.classList.remove('xl-fill'); });
  var self = this; this.fillTargets(to).forEach(function (x) { var t = self.td(x.a); if (t) t.classList.add('xl-fill'); });
};
XLGrid.prototype.doFill = function (to) {
  this.showFill(this.sel);
  var self = this, src = this.raw[this.sel], tg = this.fillTargets(to);
  var blocked = tg.filter(function (x) { return !self.editable[x.a]; });
  if (blocked.length) { this.protectedMsg(); return; }
  if (!tg.length) return;
  this.pushUndo(tg.map(function (x) { return x.a; }));
  tg.forEach(function (x) { self.raw[x.a] = typeof src === 'string' && src[0] === '=' ? self.shiftFormula(src, x.dc, x.dr) : src; });
  var far = tg.reduce(function (m, x) { return Math.abs(x.dc) + Math.abs(x.dr) > Math.abs(m.dc) + Math.abs(m.dr) ? x : m; }, tg[0]);
  this.render(); var s0 = this.sel; this.setRange(s0, far.a);
  if (this.opt.onCommit) this.opt.onCommit(this.sel, src, null);
};

/* ---------- автодополнение и подсказка аргументов ---------- */
XLGrid.prototype.update = function () { this.paintRefs(); this.showAc(); this.showTip(); this.updStatus(); };
XLGrid.prototype.anchorPos = function () {
  var ed = this.activeEd(), rr = this.root.getBoundingClientRect(), er = ed.getBoundingClientRect();
  var z = (this.root.offsetWidth && rr.width / this.root.offsetWidth) || 1; /* масштаб страницы (zoom) */
  return { left: (er.left - rr.left) / z, top: (er.bottom - rr.top) / z + 3 };
};
XLGrid.prototype.showAc = function () {
  if (this.mode !== 'edit') return this.hideAc();
  var ed = this.activeEd(), v = ed.value;
  if (v[0] !== '=') return this.hideAc();
  var before = v.slice(0, ed.selectionStart);
  if (this.inQuotes(before)) return this.hideAc();
  var m = /(^=|[=(;+\-*/^:<>&\s])([A-Za-zА-Яа-яЁё]+)$/.exec(before);
  if (!m) return this.hideAc();
  var word = m[2].toUpperCase().replace(/Ё/g, 'Е');
  var list = XL_FUNCS.filter(function (f) { return f.n.indexOf(word) === 0; });
  if (!list.length) return this.hideAc();
  this.acItems = list; this.acWord = m[2]; if (this.acIdx >= list.length) this.acIdx = 0;
  this.drawAc();
  var p = this.anchorPos();
  this.ac.style.left = p.left + 'px'; this.ac.style.top = p.top + 'px';
  this.ac.classList.add('on');
};
XLGrid.prototype.drawAc = function () {
  var self = this, h = '';
  this.acItems.forEach(function (f, k) {
    h += '<div class="xl-ac-it' + (k === self.acIdx ? ' on' : '') + '" data-i="' + k + '"><span class="xl-ac-ic">fx</span><b>' + f.n + '</b></div>';
  });
  var cur = this.acItems[this.acIdx];
  if (cur) h += '<div class="xl-ac-d">' + cur.d + '</div>';
  this.ac.innerHTML = h;
};
XLGrid.prototype.acceptAc = function (k) {
  var f = this.acItems[k]; if (!f) return;
  var ed = this.activeEd(), pos = ed.selectionStart, v = ed.value, start = pos - this.acWord.length;
  var after = v.slice(pos), add = after.charAt(0) === '(' ? '' : '(';
  ed.value = v.slice(0, start) + f.n + add + after;
  (ed === this.input ? this.cellEd : this.input).value = ed.value;
  var np = start + f.n.length + 1; ed.focus(); try { ed.setSelectionRange(np, np); } catch (x) { }
  this.acIdx = 0; this.hideAc(); this.refSpan = null; this.sizeEd(); this.showTip(); this.paintRefs(); this.updStatus();
};
XLGrid.prototype.hideAc = function () { this.ac.classList.remove('on'); this.ac.innerHTML = ''; };
XLGrid.prototype.showTip = function () {
  if (this.mode !== 'edit') return this.hideTip();
  var ed = this.activeEd(), v = ed.value;
  if (v[0] !== '=') return this.hideTip();
  var before = v.slice(1, ed.selectionStart), stack = [], q = false, word = '';
  for (var k = 0; k < before.length; k++) {
    var ch = before[k];
    if (ch === '"') { q = !q; word = ''; continue; }
    if (q) continue;
    if (/[A-Za-zА-Яа-яЁё]/.test(ch)) { word += ch; continue; }
    if (ch === '(') { stack.push({ n: word.toUpperCase().replace(/Ё/g, 'Е'), arg: 0, start: k + 2 }); word = ''; continue; }
    if (ch === ')') { stack.pop(); word = ''; continue; }
    if (ch === ';' && stack.length) stack[stack.length - 1].arg++;
    word = '';
  }
  var top = stack[stack.length - 1]; if (!top) return this.hideTip();
  var name = XL_ALIAS[top.n] || top.n, f = null;
  XL_FUNCS.forEach(function (x) { if (x.n === name) f = x; });
  if (!f) return this.hideTip();
  var args = f.a.slice(), cur;
  if (args[args.length - 1] === '...') {
    /* как в Excel: число1; [число2]; [число3]; … — список растёт по мере ввода аргументов */
    var base = args[0].replace(/\d+$/, ''), n = Math.max(2, top.arg + 2);
    args = []; for (var j = 1; j <= n; j++) args.push(j === 1 ? base + '1' : '[' + base + j + ']'); args.push('...');
    cur = top.arg;
  } else cur = Math.min(top.arg, args.length - 1);
  var parts = args.map(function (x, j) { return x === '...' ? x : '<span class="xl-tip-a" data-j="' + j + '">' + (j === cur ? '<b>' + x + '</b>' : x) + '</span>'; });
  this.tip.innerHTML = '<span class="xl-tip-n">' + f.n + '</span>(' + parts.join('; ') + ')';
  this.tipFn = { start: top.start, n: f.n };
  var p = this.anchorPos();
  this.tip.style.left = p.left + 'px'; this.tip.style.top = p.top + 'px';
  this.tip.classList.add('on');
  if (this.ac.classList.contains('on')) this.ac.style.top = (p.top + this.tip.offsetHeight + 4) + 'px';
};
XLGrid.prototype.hideTip = function () { this.tip.classList.remove('on'); };

/* ---------- подсветка ссылок и строка состояния ---------- */
XLGrid.prototype.paintRefs = function () {
  Array.prototype.forEach.call(this.tbl.querySelectorAll('td.xl-ref'), function (td) { td.classList.remove('xl-ref'); td.style.boxShadow = ''; });
  if (this.mode !== 'edit') return;
  var v = this.activeEd().value; if (v[0] !== '=') return;
  var clean = v.replace(/"[^"]*"?/g, function (s) { return new Array(s.length + 1).join(' '); });
  var re = /(^|[^A-Za-zА-Яа-яЁё0-9$])\$?([A-Za-z]{1,2})\$?(\d+)(?::\$?([A-Za-z]{1,2})\$?(\d+))?(?![A-Za-zА-Яа-яЁё(])/g, m, n = 0;
  while ((m = re.exec(clean))) {
    var c1 = XL.colNum(m[2].toUpperCase()), r1 = +m[3], c2 = m[4] ? XL.colNum(m[4].toUpperCase()) : c1, r2 = m[5] ? +m[5] : r1;
    var col = XL_REF_COLORS[n++ % XL_REF_COLORS.length];
    var cA = Math.min(c1, c2), cB = Math.max(c1, c2), rA = Math.min(r1, r2), rB = Math.max(r1, r2);
    for (var r = rA; r <= rB; r++) for (var c = cA; c <= cB; c++) {
      var td = this.td(this.addr(c, r)); if (!td) continue;
      var sh = [];
      if (r === rA) sh.push('inset 0 2px 0 0 ' + col); if (r === rB) sh.push('inset 0 -2px 0 0 ' + col);
      if (c === cA) sh.push('inset 2px 0 0 0 ' + col); if (c === cB) sh.push('inset -2px 0 0 0 ' + col);
      sh.push('inset 0 0 0 999px ' + col + '14');
      td.classList.add('xl-ref'); td.style.boxShadow = sh.join(',');
    }
  }
};
XLGrid.prototype.updStatus = function () {
  var st;
  if (this.mode === 'edit') st = this.canPoint() && (this.refSpan || this.drag) ? 'Укажите' : (this.enterMode ? 'Ввод' : 'Правка');
  else st = 'Готово';
  var extra = '';
  if (this.mode !== 'edit' && this.range) {
    var self = this, nums = [], cnt = 0;
    this.rangeCells().forEach(function (a) { var v; try { v = self.value(a); } catch (e) { v = null; } if (v !== undefined && v !== null && v !== '') cnt++; if (typeof v === 'number') nums.push(v); });
    if (nums.length) {
      var s = nums.reduce(function (x, y) { return x + y; }, 0);
      extra = '<span>Среднее: ' + XL.fmt(s / nums.length) + '</span><span>Количество: ' + cnt + '</span><span>Сумма: ' + XL.fmt(s) + '</span>';
    } else if (cnt > 1) extra = '<span>Количество: ' + cnt + '</span>';
  }
  this.status.innerHTML = '<span class="xl-st-m">' + st + '</span><span class="xl-st-r">' + extra + '</span>';
};

(function(){var s2=document.createElement('style');s2.textContent='.xl-wrap{position:relative}.xl-ants{position:absolute;display:none;pointer-events:none;z-index:4;border:2px dashed #2f5597;animation:xlants .6s linear infinite}.xl-ants.on{display:block}@keyframes xlants{50%{border-color:#9db3df}}.xl-tip-a{cursor:pointer}.xl-tip-a:hover{text-decoration:underline}';document.head.appendChild(s2);})();
(function(){var st=document.createElement('style');st.textContent='.xlwin{--g:#217346;--g2:#185c37;--g3:#e9f5ee;--g4:#c6e5d2;--hd:#f3f3f3;--yel:#fff2cc;--red:#c42b1c;--blue:#2f5597;--sh:0 1px 2px rgba(0,0,0,.06),0 4px 14px rgba(0,0,0,.07)}\n/* Excel grid */\n.xl{border:1px solid #bfbfbf;border-radius:6px;background:#fff;box-shadow:var(--sh);position:relative}\n.xl-wrap{border-radius:0 0 6px 6px}\n.xl-bar{display:flex;align-items:center;border-bottom:1px solid #d0d0d0;background:#fff;height:36px;position:relative;z-index:5;border-radius:6px 6px 0 0}\n.xl-inwrap{flex:1;position:relative;height:100%}\n.xl-name{width:70px;text-align:center;border-right:1px solid #d0d0d0;font-size:14px;height:100%;display:grid;place-items:center;background:#fafafa}\n.xl-input{width:100%;border:0;height:100%;background:transparent;padding:0 10px;font-family:Consolas,"Courier New",monospace;font-size:16px;outline:none}\n.xl-input:focus{background:#fbfffc}\n.xl-input.xl-ro{color:#555;background:#fafafa}\n.xl-enter{border:0;border-left:1px solid #d0d0d0;background:#fff;color:var(--g);width:40px;height:100%;cursor:pointer;font-size:17px}\n.xl-wrap{overflow:auto}\n.xl-grid{border-collapse:collapse;font-size:15px;min-width:100%;table-layout:fixed}\n.xl-grid td{overflow:hidden;text-overflow:ellipsis}\n.xl-grid th{background:var(--hd);color:#444;font-weight:400;border:1px solid #d9d9d9;font-size:13px;padding:3px 6px}\n.xl-grid th.xl-rh{width:38px;text-align:center}\n.xl-grid td{border:1px solid #e1e1e1;height:30px;padding:2px 8px;cursor:cell;white-space:nowrap}\n.xl-grid td.xl-num{text-align:right}\n.xl-grid td.xl-err{color:var(--red);font-weight:600;text-align:center}\n.xl-grid td.xl-sel{outline:2px solid var(--g);outline-offset:-2px;background:#f2fbf5}\n.xl-grid td.xl-edit{background:var(--yel)}\n.xl-grid td.xl-edit.xl-sel{background:#fff7da}\n.xl-grid td.xl-f{color:#0b3d22}\n.xl-grid td.h{background:var(--g);color:#fff;font-weight:600;text-align:center;white-space:normal;font-size:14px;line-height:1.2}\n.xl-grid td.b{font-weight:700}\n.xl-grid td.lbl{font-weight:600;text-align:right;color:var(--g2)}\n.xl{outline:none}\n.xl:focus-visible{outline:none}\n.xl-btns{display:flex;align-items:center;gap:2px;padding:0 6px;border-right:1px solid #d0d0d0;height:100%;color:#777}\n.xl-btns span{width:22px;text-align:center;cursor:pointer;font-size:14px;user-select:none}\n.xl-btns .xl-x:hover{color:var(--red)}\n.xl-btns .xl-v:hover{color:var(--g)}\n.xl-btns .xl-fx{font-family:Georgia,serif;font-style:italic;cursor:default}\n.xl-wrap{position:relative}\n.xl-grid{user-select:none}\n.xl-grid th.on{background:#d3e9db;color:var(--g2);font-weight:700;border-bottom:2px solid var(--g)}\n.xl-grid th.xl-rh.on{border-bottom:1px solid #d9d9d9;border-right:2px solid var(--g)}\n.xl-grid td.xl-rsel{background:#dfeee5}\n.xl-grid td.xl-edit.xl-rsel{background:#f4ecc7}\n.xl-grid td.xl-fill{outline:1px dashed #555;outline-offset:-2px}\n.xl-grid td.xl-point{outline:2px dashed var(--blue);outline-offset:-3px}\n.xl-grid td.xl-editing{color:transparent}\n.xl-celled{display:none;position:absolute;z-index:4;border:2px solid var(--g);background:#fff;font-family:"Segoe UI",Calibri,Arial,sans-serif;font-size:15px;padding:0 6px;outline:none;box-shadow:0 2px 8px rgba(0,0,0,.18)}\n.xl-celled.on{display:block}\n.xl-handle{display:none;position:absolute;z-index:3;width:8px;height:8px;background:var(--g);border:1px solid #fff;cursor:crosshair}\n.xl-handle.on{display:block}\n.xl-tip{display:none;position:absolute;z-index:20;background:#fffff0;border:1px solid #bdbdbd;border-radius:4px;padding:4px 10px;font-size:14px;color:#333;box-shadow:0 3px 10px rgba(0,0,0,.15);white-space:nowrap}\n.xl-tip.on{display:block}\n.xl-tip b{font-weight:700;color:#000}\n.xl-tip-n{color:var(--g2);font-weight:600}\n.xl-ac{display:none;position:absolute;z-index:21;min-width:230px;max-width:420px;background:#fff;border:1px solid #bdbdbd;border-radius:6px;box-shadow:0 6px 18px rgba(0,0,0,.18);padding:4px 0;font-size:15px}\n.xl-ac.on{display:block}\n.xl-ac-it{display:flex;align-items:center;gap:8px;padding:4px 12px;cursor:pointer}\n.xl-ac-it:hover{background:#eef6f1}\n.xl-ac-it.on{background:var(--g4)}\n.xl-ac-ic{font-family:Georgia,serif;font-style:italic;font-size:12px;color:#666;border:1px solid #bbb;border-radius:3px;padding:0 4px;background:#fafafa}\n.xl-ac-d{border-top:1px solid #e3e3e3;margin-top:4px;padding:6px 12px 4px;font-size:13px;color:#444;white-space:normal}\n.xl-box{display:none;position:absolute;z-index:30;left:50%;top:60px;transform:translateX(-50%);width:min(440px,92%);background:#fff;border:1px solid #9a9a9a;border-radius:8px;box-shadow:0 12px 34px rgba(0,0,0,.28);overflow:hidden}\n.xl-box.on{display:block}\n.xl-box-t{background:var(--g);color:#fff;font-weight:600;padding:8px 14px;font-size:15px}\n.xl-box-b{display:flex;gap:12px;padding:14px 16px;font-size:15px;align-items:flex-start}\n.xl-box-i{flex:none;width:30px;height:30px;border-radius:50%;background:#d39e00;color:#fff;font-weight:800;display:grid;place-items:center}\n.xl-box-sub{display:block;margin-top:6px;color:#666;font-size:13px}\n.xl-box-f{display:flex;justify-content:flex-end;padding:0 16px 14px}\n.xl-box-ok{border:1px solid var(--g);background:var(--g);color:#fff;border-radius:6px;padding:6px 26px;font-weight:600;cursor:pointer}\n.xl-status{display:flex;justify-content:space-between;gap:12px;background:#f3f3f3;border-top:1px solid #d0d0d0;padding:3px 12px;font-size:13px;color:#444;border-radius:0 0 6px 6px}\n.xl-st-r span{margin-left:18px}\n.xl-input[readonly]{cursor:default}\n.xl-grid td.xl-bool{text-align:center}\n.xl{border-radius:12px;border-color:#d7dfdb;box-shadow:0 1px 2px rgba(16,24,40,.04)}\n.xl-bar{border-radius:12px 12px 0 0}\n.xl-status{border-radius:0 0 12px 12px}\n.xl-grid td.h{background:#e9f3ee;color:var(--g2)}';document.head.appendChild(st);})();
