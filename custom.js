// הקניות של הבית: מסך הבית, הרשימה בחנות, סיום קנייה ותקציב.
(function () {
  'use strict';
  const LA = window.LazyApp, h = LA.helpers, { esc, icon, money } = h;
  const { depts, stores } = window.HOME_SHOP;
  const NEED = 'צריך', CART = 'בעגלה', HAVE = 'יש בבית';

  // מוצרים נפוצים: השלמה אוטומטית ומחלקה נכונה. בלי מחירים
  const COMMON = {
    'פירות וירקות': 'עגבניות,עגבניות שרי,מלפפונים,גמבה,פלפל,בצל,בצל ירוק,שום,תפוחי אדמה,בטטה,גזר,קישואים,חציל,כרוב,כרובית,ברוקולי,חסה,פטרוזיליה,כוסברה,שמיר,נענע,סלרי,פטריות,אבוקדו,לימון,תפוחים,בננות,תפוזים,קלמנטינות,ענבים,אבטיח,מלון,אגסים,תמרים',
    'לחם ומאפים': 'לחם,לחמניות,פיתות,חלות,חלה,טורטיות,לחם מלא,בגט',
    'חלב וביצים': 'חלב,ביצים,קוטג׳,גבינה לבנה,גבינה צהובה,גבינה בולגרית,שמנת,שמנת מתוקה,יוגורט,חמאה,מעדנים,שוקו,לבן,מוצרלה,חלב סויה',
    'בשר ודגים': 'עוף,חזה עוף,כרעיים,שניצל,בשר טחון,נקניקיות,סלמון,דג,הודו,פסטרמה,כבד',
    'קפואים': 'שניצל תירס,אפונה קפואה,ירקות קפואים,פיצה קפואה,בורקס,גלידה,בצק עלים,ארטיקים,צ׳יפס',
    'יבשים ושימורים': 'אורז,פסטה,פתיתים,קוסקוס,קמח,סוכר,מלח,שמן,שמן זית,טונה,תירס,רסק עגבניות,טחינה,חומוס,עדשים,שעועית,קפה,תה,דבש,ריבה,שוקולד למריחה,קורנפלקס,פירורי לחם,קטשופ,מיונז,חרדל,חומץ,סויה,מלפפון חמוץ,זיתים,אבקת מרק,פפריקה,שיבולת שועל,אבקת אפייה,קטניות',
    'חטיפים ומתוקים': 'במבה,ביסלי,שוקולד,עוגיות,וופלים,קרקרים,סוכריות,פיצוחים,פופקורן,פריכיות',
    'שתייה': 'מים,מיץ ענבים,מיץ תפוזים,קולה,סודה,יין,פטל,בירה',
    'ניקיון': 'נייר טואלט,מגבות נייר,סבון כלים,אבקת כביסה,ג׳ל כביסה,מרכך כביסה,אקונומיקה,שקיות אשפה,טבליות למדיח,סקוטש,נוזל רצפות,מגבונים לניקוי,נייר כסף,נייר אפייה,ניילון נצמד,כלים חד פעמיים,נרות שבת',
    'טיפוח ותינוקות': 'שמפו,מרכך שיער,סבון,סבון ידיים,משחת שיניים,מברשת שיניים,דאודורנט,טיטולים,מגבונים,מטרנה,קרם גוף,צמר גפן,סכיני גילוח'
  };
  const norm = s => String(s || '').trim().replace(/\s+/g, ' ').replace(/['’`]/g, '׳');
  const DEPT = {};
  for (const [d, list] of Object.entries(COMMON)) for (const n of list.split(',')) DEPT[n] = d;
  const NAMES = Object.keys(DEPT);
  // קודם שם זהה, אחר כך השם הנפוץ הארוך ביותר שמופיע במילים שהוקלדו ("חלב 3%" = חלב)
  function deptOf(name) {
    const n = norm(name);
    if (DEPT[n]) return DEPT[n];
    const hit = NAMES.filter(x => ` ${n} `.includes(` ${x} `)).sort((a, b) => b.length - a.length)[0];
    return hit ? DEPT[hit] : 'אחר';
  }

  // יחיד ורבים של אותו מוצר. השם הראשון הוא זה שמוצג
  const SAME = {};
  for (const g of ['עגבניות,עגבנייה,עגבניה', 'מלפפונים,מלפפון', 'קישואים,קישוא', 'חציל,חצילים', 'גזר,גזרים', 'בצל,בצלים', 'פלפל,פלפלים', 'לימון,לימונים', 'תפוחים,תפוח,תפוח עץ', 'תפוחי אדמה,תפוח אדמה', 'בטטה,בטטות', 'בננות,בננה', 'תפוזים,תפוז', 'קלמנטינות,קלמנטינה', 'אגסים,אגס', 'אבוקדו,אבוקדואים', 'ביצים,ביצה', 'חלות,חלה', 'פיתות,פיתה', 'לחמניות,לחמנייה', 'טורטיות,טורטיה', 'יוגורט,יוגורטים', 'מעדנים,מעדן', 'כרעיים,כרעיים עוף', 'סקוטש,סקוצ׳ים,סקוצ׳', 'מברשת שיניים,מברשות שיניים', 'נייר כסף,רדיד אלומיניום', 'שקיות אשפה,שקית אשפה', 'קרקרים,קרקר', 'עוגיות,עוגייה'])
    for (const n of g.split(',')) SAME[n] = g.split(',')[0];
  const keyOf = name => { const n = norm(name); return SAME[n] || n; };

  const KG = 'קילו', DAY = 864e5;
  const items = () => h.rows.items || [];
  const trips = () => h.rows.trips || [];
  const by = s => items().filter(i => i.status === s);
  const itemOf = key => items().find(i => keyOf(i.name) === key);
  const onList = i => Boolean(i) && (i.status === NEED || i.status === CART);
  const num = v => Math.max(0, +v || 0);
  const today = () => new Date().toLocaleDateString('sv-SE');
  const plus = days => new Date(Date.now() + days * DAY).toLocaleDateString('sv-SE');
  const daysSince = d => Math.round((new Date(today()) - new Date(d)) / DAY);
  const monthTrips = () => trips().filter(t => String(t.when || '').slice(0, 7) === today().slice(0, 7));
  const budget = () => Math.max(0, +String(h.settings.budget || '').replace(/[^\d.]/g, '') || 0);
  const count = (n, one, many) => n === 1 ? one : `${n} ${many}`;
  const price = n => `${n.toFixed(2)} ₪`;
  const qtyText = i => { const q = num(i.qty); if (!q) return ''; if (i.unit !== KG) return String(q); return q === .5 ? 'חצי קילו' : q === 1 ? 'קילו' : `${q} קילו`; };
  const pastText = b => { const q = Math.round(b.qty * 10) / 10 || .1; return b.unit !== KG ? String(num(b.qty)) : q === .5 ? 'חצי קילו' : q === 1 ? 'קילו אחד' : `${q} קילו`; };
  const ago = d => { const n = daysSince(d); return n <= 0 ? 'היום' : n === 1 ? 'אתמול' : n < 14 ? `לפני ${n} ימים` : n < 21 ? 'לפני שבועיים' : n < 60 ? `לפני ${Math.round(n / 7)} שבועות` : `לפני ${Math.round(n / 30)} חודשים`; };

  // מה קנינו עד היום, לפי הפירוט ששמור בקניות (lines). פיקדון ושקיות קנייה הם לא מוצרים
  const CATS = { 'ירקות ופירות': 'פירות וירקות', 'חלב, ביצים וגבינות': 'חלב וביצים', 'בשר, עוף ודגים': 'בשר ודגים', 'לחם ומזווה': 'יבשים ושימורים', 'מתוקים ונשנושים': 'חטיפים ומתוקים', 'נייר וחד-פעמי': 'ניקיון', 'ניקיון וכביסה': 'ניקיון', 'היגיינה וטיפוח': 'טיפוח ותינוקות' };
  let H = new Map();
  function refresh() {
    H = new Map();
    const sorted = trips().filter(t => Array.isArray(t.lines) && t.when).sort((a, b) => a.when < b.when ? -1 : 1);
    for (const t of sorted) for (const l of t.lines) {
      const key = keyOf(l.name);
      if (!key || /^פיקדון|^שקיות קנייה$/.test(key)) continue;
      if (!H.has(key)) H.set(key, { key, cat: '', buys: [] });
      const e = H.get(key), unit = /ק["״]ג|קילו/.test(l.unit || '') ? KG : '', last = e.buys[e.buys.length - 1];
      e.cat = depts.includes(l.cat) ? l.cat : CATS[l.cat] || e.cat;
      if (last && last.when === t.when && last.unit === unit) { last.qty += num(l.qty); last.paid += num(l.paid); }
      else e.buys.push({ when: t.when, qty: num(l.qty), paid: num(l.paid), unit });
    }
  }
  const lastBuy = key => { const e = H.get(key); return e ? e.buys[e.buys.length - 1] : null; };
  const lastPrice = key => { const e = H.get(key); return e ? [...e.buys].reverse().find(b => b.paid > 0 && b.qty > 0) : null; };
  const deptFor = name => DEPT[norm(name)] || DEPT[keyOf(name)] || (H.get(keyOf(name)) || {}).cat || deptOf(name);

  // כמה המוצר יעלה בערך. null = אין מאיפה לדעת. מחיר שנכתב ביד קודם לקבלה
  function cost(i) {
    const q = num(i.qty), own = num(i.price);
    if (own) return own * (q || 1);
    const l = lastPrice(keyOf(i.name));
    if (!l) return null;
    if (!q) return l.paid;                                  // בלי כמות: כמו בפעם הקודמת
    if ((i.unit === KG) === (l.unit === KG)) return l.paid / l.qty * q;
    return l.unit === KG ? l.paid : null;                   // "3 לימונים" כשהמחיר הוא לקילו: כמו בפעם הקודמת
  }
  const sum = list => list.reduce((a, i) => a + (cost(i) || 0), 0);
  const noPrice = list => list.filter(i => cost(i) === null).length;
  const estText = list => { const est = sum(list), miss = noPrice(list); return est ? `בערך ${money(est)}${miss ? `, ועוד ${count(miss, 'מוצר אחד', 'מוצרים')} בלי מחיר` : ''}` : 'עוד אין מחירים'; };

  // מה עומד להיגמר: רק מוצר שנקנה לפחות בשני ימים שונים. כמה זמן הוא מחזיק, לפי הקצב עד היום
  function due() {
    const out = [];
    for (const e of H.values()) {
      const days = [...new Set(e.buys.map(b => b.when))];
      if (days.length < 2) continue;
      const it = itemOf(e.key);
      if (onList(it) || (it && String(it.snooze || '') > today())) continue;
      const last = e.buys[e.buys.length - 1], before = e.buys.slice(0, -1).filter(b => b.when !== last.when);
      const span = (new Date(last.when) - new Date(days[0])) / DAY, gap = span / (days.length - 1);
      let lasts = gap;
      if (last.qty && before.every(b => b.unit === last.unit && b.qty)) lasts = Math.min(gap * 2, Math.max(gap / 2, last.qty / (before.reduce((a, b) => a + b.qty, 0) / span)));
      const since = daysSince(last.when);
      if (since >= Math.max(3, lasts * .9)) out.push({ key: e.key, since, last: last.when, gap: Math.max(1, Math.round(gap)), over: since / lasts });
    }
    return out.sort((a, b) => b.over - a.over);
  }

  const ui = { store: '', want: false, pick: new Set(), all: false };
  const guard = async fn => { try { await fn(); } catch (e) { h.toast(e.message || 'השמירה נכשלה, נסו שוב'); } };

  // ציור מחדש בלי לקפוץ לראש המסך: חשוב כשמסמנים מוצרים בזה אחר זה
  function draw() { const y = window.scrollY; h.render(); window.scrollTo(0, y); }

  const addForm = ph => `<form class="add" data-add>
      <input name="n" list="common" autocomplete="off" enterkeyhint="done" placeholder="${ph}" aria-label="הוספת מוצר לרשימה">
      <button class="add__b" aria-label="הוספה">${icon('plus')}</button>
      <datalist id="common">${[...new Set([...items().map(i => i.name), ...NAMES])].map(n => `<option value="${esc(n)}">`).join('')}</datalist>
    </form>`;

  // "3 חלב", "חלב 3", "2 קילו עגבניות", "חצי קילו זיתים". "חלב 3%" ו"רבע לשבע" נשארים שם
  function parse(text) {
    let n = norm(text).replace(/^[-•*·]\s*/, ''), m;
    const W = { 'חצי': .5, 'רבע': .25, 'קילו וחצי': 1.5 }, U = '(?:קילו|ק["״]ג|קג)';
    const amount = '(?:(\\d{1,2}(?:\\.\\d{1,2})?) ?' + U + '( וחצי)?|(חצי|רבע) ' + U + '|(קילו וחצי)|(קילו))';
    if ((m = n.match(new RegExp('^' + amount + ' (.+)$'))) || (m = n.match(new RegExp('^(.+?) ' + amount + '$')))) {
      const front = new RegExp('^' + amount + ' ').test(n), g = front ? m.slice(1, 6) : m.slice(2, 7), name = front ? m[6] : m[1];
      const q = g[0] ? +g[0] + (g[1] ? .5 : 0) : g[2] ? W[g[2]] : g[3] ? 1.5 : 1;
      if (q) return { name: name.trim(), qty: q, unit: KG };
    }
    if ((m = n.match(/^(\d{1,2}) (\D.*)$/))) return { name: m[2], qty: +m[1] || '', unit: '' };
    if ((m = n.match(/^(.*\D) (\d{1,2})$/))) return { name: m[1].trim(), qty: +m[2] || '', unit: '' };
    return { name: n, qty: '', unit: '' };
  }
  // פסיק בין שתי ספרות הוא נקודה עשרונית ("1,5 קילו"), כל פסיק אחר מפריד בין מוצרים
  const split = text => String(text).replace(/(\d),(?=\d)/g, '$1.').split(/[,;\n]+/).map(parse).filter(p => p.name);

  // מכניס לרשימה, בלי כפילויות. מחזיר מה היה קודם, בשביל ביטול
  async function put(p) {
    const old = itemOf(keyOf(p.name));
    if (old) {
      const before = { ...old }, was = old.status;
      await h.save('items', { ...old, status: NEED, qty: p.qty || (was === HAVE ? '' : old.qty), unit: p.qty ? p.unit : (was === HAVE ? '' : old.unit || ''), snooze: '' });
      return { name: old.name, was, before };
    }
    const made = await h.save('items', { name: p.name, status: NEED, always: false, want: false, qty: p.qty || '', unit: p.unit || '', dept: deptFor(p.name), store: ui.store || 'סופר', price: '', note: '' });
    return { name: made.name, was: '', id: made.id, dept: made.dept };
  }
  const undoPut = done => () => guard(async () => { for (const d of done) { if (d.id) await h.remove('items', d.id); else await h.save('items', d.before); } h.render(); });

  async function addText(text) {
    refresh();
    const done = [];
    for (const p of split(text)) done.push(await put(p));
    if (!done.length) return;
    h.render();
    if (done.length === 1) { const d = done[0]; h.toast(d.was === NEED ? `${d.name} כבר ברשימה` : `${d.name} ברשימה${d.dept ? ` · ${d.dept}` : ''}`); return; }
    const had = done.filter(d => d.was === NEED).length, fresh = done.length - had;
    h.toast([fresh ? count(fresh, 'מוצר אחד נכנס לרשימה', 'מוצרים נכנסו לרשימה') : '', had ? count(had, 'אחד כבר היה', 'כבר היו') : ''].filter(Boolean).join(', '), undoPut([...done].reverse()));
  }

  // ---------- בית ----------
  const dueRow = d => `<div class="due"><span><b>${esc(d.key)}</b><small>נקנה ${esc(ago(d.last))}, בדרך כלל ${d.gap === 1 ? 'כל יום' : `כל ${d.gap} ימים`}</small></span><button class="btn btn--primary btn--sm due__add" data-put="${esc(d.key)}" aria-label="הוספת ${esc(d.key)} לרשימה">${icon('plus')}</button><button class="btn btn--ghost btn--sm" data-snooze="${esc(d.key)}">לא עכשיו</button></div>`;
  // כמה נשאר החודש, כולל מה שברשימה
  function budgetHtml(open) {
    const spent = monthTrips().reduce((a, t) => a + (+t.total || 0), 0), b = budget(), est = sum(open), after = b - spent - est;
    const month = new Date().toLocaleDateString('he-IL', { month: 'long' }), w = n => Math.max(0, Math.min(100, n / b * 100)).toFixed(1);
    return `<a class="kpi kpi--wide" href="${b ? '#/t/trips' : '#/settings'}"><span>הוצאות ${esc(month)}</span><b>${esc(money(spent))}</b>
          ${b ? `<i class="bar ${after < 0 ? 'over' : ''}"><i style="width:${w(spent)}%"></i>${est ? `<i class="plan" style="width:${Math.min(+w(est), 100 - +w(spent)).toFixed(1)}%"></i>` : ''}</i>
          <span>${spent > b ? `עברתם את היעד ב-${esc(money(spent - b))}` : `נשארו ${esc(money(b - spent))} מתוך ${esc(money(b))}`}</span>
          ${est && spent <= b ? `<span>${after >= 0 ? `אחרי הרשימה יישארו בערך ${esc(money(after))}` : `הרשימה תעבור את היעד בערך ב-${esc(money(-after))}`}</span>` : ''}` : '<span>לחצו כדי לקבוע יעד חודשי</span>'}</a>`;
  }
  LA.view('home', () => {
    refresh();
    const need = by(NEED), cart = by(CART), open = [...need, ...cart], soon = due().slice(0, 4), keys = new Set(soon.map(d => d.key));
    const maybe = items().filter(i => i.always && i.status === HAVE && !keys.has(keyOf(i.name)) && !(String(i.snooze || '') > today())).sort((x, y) => String(x.last || '') < String(y.last || '') ? -1 : 1).slice(0, 12);
    return `${h.top(h.settings.name || window.BLUEPRINT.name, new Date().toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' }))}
      ${addForm('חלב, ביצים, לחם')}
      <div class="kpis kpis--home">
        <a class="kpi" href="#/x/shop"><b>${open.length ? count(need.length, 'מוצר אחד', 'מוצרים') : 'הרשימה ריקה'}</b>
          <span>${open.length ? `${esc(estText(open))}${cart.length ? ` · ${count(cart.length, 'אחד כבר בעגלה', 'כבר בעגלה')}` : ''}` : 'כתבו למעלה מה חסר, אפשר כמה מוצרים עם פסיקים'}</span>
          ${open.length ? `<span class="go">${icon('list')}לרשימה</span>` : ''}</a>
        ${budgetHtml(open)}
      </div>
      <section class="section"><div class="section__head"><h2>אולי חסר?</h2></div>
        ${soon.length ? `<div class="card dues">${soon.map(dueRow).join('')}</div>` : ''}
        ${maybe.length ? `<p class="muted">מוצרים קבועים שלא ברשימה. לחיצה מוסיפה.</p><div class="wrapchips">${maybe.map(i => `<button class="chip-btn" data-need="${esc(i.id)}">${icon('plus')}${esc(i.name)}</button>`).join('')}</div>` : ''}
        <a class="btn btn--ghost more" href="#/x/more">${icon('list')}מה עוד חסר?</a>
      </section>`;
  });

  // ---------- הרשימה ----------
  LA.view('shop', () => {
    refresh();
    const all = [...by(NEED), ...by(CART)];
    const used = stores.filter(s => all.some(i => (i.store || 'סופר') === s));
    if (ui.store && !used.includes(ui.store)) ui.store = '';
    const list = ui.store ? all.filter(i => (i.store || 'סופר') === ui.store) : all;
    const need = list.filter(i => i.status === NEED), cart = list.filter(i => i.status === CART);
    const info = i => {
      const c = cost(i), l = lastPrice(keyOf(i.name));
      const past = !num(i.qty) && !num(i.price) && l && i.status === NEED ? `בפעם הקודמת ${pastText(l)}` : '';
      return [i.note, !ui.store && i.store && i.store !== 'סופר' ? i.store : '', past, c ? `בערך ${money(c)}` : ''].filter(Boolean).join(' · ');
    };
    const row = i => `<div class="row ${i.status === CART ? 'in' : ''}">
        <button class="row__tick" ${ui.want ? 'data-want' : 'data-tick'}="${esc(i.id)}" aria-pressed="${ui.want ? Boolean(i.want) : i.status === CART}"><span class="row__box ${ui.want ? `row__box--w ${i.want ? 'on' : ''}` : ''}">${icon(ui.want ? 'star' : 'check')}</span>
          <span class="row__t"><b>${esc(i.name)}${i.want ? ' <i class="want">בא לי</i>' : ''}</b>${info(i) ? `<small>${esc(info(i))}</small>` : ''}</span></button>
        ${i.status === CART || ui.want ? `<em>${esc(qtyText(i))}</em>` : `<span class="row__q"><button data-q="1" data-id="${esc(i.id)}" aria-label="עוד ${esc(i.name)}">+</button><b>${esc(qtyText(i))}</b><button data-q="-1" data-id="${esc(i.id)}" aria-label="${num(i.qty) ? 'פחות' : 'הסרה מהרשימה:'} ${esc(i.name)}">${num(i.qty) ? '−' : icon('trash')}</button></span>`}
      </div>`;
    const known = d => depts.includes(d) ? d : 'אחר';
    const groups = depts.map(d => [d, need.filter(i => known(i.dept) === d)]).filter(x => x[1].length);
    const wants = list.filter(i => i.want), extra = sum(wants);
    return `${h.top('הרשימה', list.length ? estText(list) : '')}
      ${addForm('חלב, ביצים, לחם')}
      <div class="wrapchips tools"><a class="chip-btn" href="#/x/more">${icon('list')}מה עוד חסר?</a>${list.length ? `<button class="chip-btn ${ui.want ? 'on' : ''}" data-wants aria-pressed="${ui.want}">${icon('star')}${ui.want ? 'סיימתי לסמן' : 'בא לי'}</button>` : ''}${need.length ? `<button class="chip-btn" data-copy aria-label="העתקת הרשימה לוואטסאפ">${icon('chat')}לוואטסאפ</button>` : ''}</div>
      ${ui.want ? '<p class="muted">לחצו על מה שלא חייבים, אלא סתם בא לכם.</p>' : wants.length ? `<p class="muted">${count(wants.length, 'מוצר אחד', 'מוצרים')} שסתם בא לכם${extra ? `, בערך ${esc(money(extra))} מהסכום` : ''}.</p>` : ''}
      ${used.length > 1 ? `<div class="chips"><button class="chip-btn ${ui.store ? '' : 'on'}" data-store="">הכול <em>${all.length}</em></button>${used.map(s => `<button class="chip-btn ${ui.store === s ? 'on' : ''}" data-store="${esc(s)}">${esc(s)} <em>${all.filter(i => (i.store || 'סופר') === s).length}</em></button>`).join('')}</div>` : ''}
      ${groups.map(([d, l]) => `<section class="dept"><h2>${esc(d)} <em>${l.length}</em></h2><div class="card">${l.map(row).join('')}</div></section>`).join('')}
      ${cart.length ? `<section class="dept dept--in"><h2>בעגלה <em>${cart.length}</em></h2><div class="card">${cart.map(row).join('')}</div></section>` : ''}
      ${!list.length ? `<div class="empty" style="margin-top:20px"><b>הרשימה ריקה</b>כתבו למעלה מה חסר, אפשר כמה מוצרים עם פסיקים.</div>` : ''}
      ${!need.length && cart.length ? '<p class="muted done">הכול בעגלה. אפשר ללכת לקופה.</p>' : ''}
      ${cart.length && !ui.want ? `<a class="fab" href="#/x/finish">${icon('check')}סיימנו לקנות</a>` : ''}`;
  });

  // ---------- מה עוד חסר ----------
  LA.view('more', () => {
    refresh();
    const soon = due(), soonKeys = new Set(soon.map(d => d.key)), seen = new Set(), mine = [], rest = [];
    const add = (to, key, dept, last) => { if (seen.has(key)) return; seen.add(key); if (!onList(itemOf(key)) && !soonKeys.has(key)) to.push({ key, dept: depts.includes(dept) ? dept : 'אחר', last }); };
    for (const e of H.values()) add(mine, e.key, (itemOf(e.key) || {}).dept || deptFor(e.key), e.buys[e.buys.length - 1].when);
    for (const i of items()) add(mine, keyOf(i.name), i.dept, i.last || '');
    for (const n of NAMES) add(rest, keyOf(n), DEPT[n], '');
    const chip = x => `<button class="chip-btn ${ui.pick.has(x.key) ? 'on' : ''}" data-pick="${esc(x.key)}" aria-pressed="${ui.pick.has(x.key)}">${icon(ui.pick.has(x.key) ? 'check' : 'plus')}${esc((itemOf(x.key) || {}).name || x.key)}${x.last ? ` <em>${esc(ago(x.last))}</em>` : ''}</button>`;
    const groups = list => depts.map(d => [d, list.filter(x => x.dept === d).sort((a, b) => a.last < b.last ? -1 : a.last > b.last ? 1 : 0)]).filter(g => g[1].length)
      .map(([d, l]) => `<section class="dept"><h2>${esc(d)}</h2><div class="wrapchips">${l.map(chip).join('')}</div></section>`).join('');
    const n = ui.pick.size, listed = items().filter(onList).length;
    return `${h.top('מה עוד חסר?', listed ? `${count(listed, 'מוצר אחד כבר ברשימה', 'מוצרים כבר ברשימה')}` : '', '#/x/shop')}
      ${soon.length ? `<section class="dept"><h2>אולי עומד להיגמר</h2><div class="card dues">${soon.map(dueRow).join('')}</div></section>` : ''}
      ${mine.length ? `<p class="muted" style="margin-top:18px">מה שכבר קניתם. מסמנים מה חסר, ומוסיפים הכול יחד.</p>${groups(mine)}` : ''}
      ${ui.all || !mine.length ? `${mine.length ? '<h2 class="moreh">עוד מוצרים</h2>' : ''}${groups(rest)}` : `<button class="btn btn--ghost more" data-all>${icon('plus')}עוד מוצרים לפי מחלקה</button>`}
      <div style="height:90px"></div>
      ${n ? `<div class="savebar savebar--up"><button class="btn btn--primary" data-putall>${icon('plus')}${count(n, 'הוספת מוצר אחד לרשימה', 'מוצרים: הוספה לרשימה')}</button></div>` : ''}`;
  });

  // הרשימה כהודעה, בלי מה שכבר בעגלה
  function message() {
    const list = by(NEED).filter(i => !ui.store || (i.store || 'סופר') === ui.store), known = d => depts.includes(d) ? d : 'אחר';
    return ['*רשימת קניות*', ...depts.map(d => [d, list.filter(i => known(i.dept) === d)]).filter(g => g[1].length)
      .map(([d, l]) => `*${d}*\n${l.map(i => `- ${i.name}${qtyText(i) ? `, ${qtyText(i)}` : ''}${i.note ? ` (${i.note})` : ''}${i.want ? ' (בא לי)' : ''}`).join('\n')}`)].join('\n\n');
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* דפדפן ישן */ }
    const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(t); t.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* ריק */ } t.remove(); return ok;
  }

  // ---------- סיום קנייה ----------
  const finishItems = () => by(CART).filter(i => !ui.store || (i.store || 'סופר') === ui.store);
  LA.view('finish', () => {
    refresh();
    const cart = finishItems(), est = Math.round(sum(cart)), miss = noPrice(cart);
    if (!cart.length) return `${h.top('סיום קנייה', '', '#/x/shop')}<div class="empty"><b>העגלה ריקה</b>סמנו ברשימה מה קניתם.</div>`;
    const freq = stores.map(s => [s, cart.filter(i => (i.store || 'סופר') === s).length]).sort((a, b) => b[1] - a[1])[0][0];
    const left = by(NEED).filter(i => !ui.store || (i.store || 'סופר') === ui.store).length;
    return `${h.top('סיום קנייה', `${count(cart.length, 'מוצר אחד', 'מוצרים')} בעגלה`, '#/x/shop')}
      <form class="form" data-finish novalidate>
        <div class="f"><span>איפה קניתם</span><div class="pills">${stores.map(s => `<label><input type="radio" name="store" value="${esc(s)}" ${s === (ui.store || freq) ? 'checked' : ''}>${esc(s)}</label>`).join('')}</div></div>
        <div class="f" data-f="total"><label for="t-total">כמה שילמתם</label><div class="money-in"><input id="t-total" name="total" type="text" inputmode="decimal" dir="ltr" autocomplete="off"><b>₪</b></div>
          ${est ? `<small class="muted">הערכנו ${esc(money(est))}${miss ? `, בלי ${count(miss, 'מוצר אחד', 'מוצרים')} שאין להם מחיר` : ''}</small>` : ''}<span class="err" hidden></span></div>
        <div class="f"><span>חשבונית (לא חובה)</span><div class="photo-in"><label class="btn btn--ghost btn--sm">${icon('camera')}צילום<input type="file" accept="image/*" capture="environment" data-photo="photo" hidden></label><input type="hidden" name="photo" value=""></div></div>
        <div class="f" data-f="link"><label for="t-link">קישור לחשבונית (לא חובה)</label><input id="t-link" name="link" type="url" inputmode="url" dir="ltr" autocomplete="off"><span class="err" hidden></span></div>
        ${left ? `<p class="muted">${count(left, 'מוצר אחד שלא קניתם יישאר', 'מוצרים שלא קניתם יישארו')} ברשימה.</p>` : ''}
        <div style="height:70px"></div>
        <div class="savebar savebar--up"><button class="btn btn--primary" type="submit">${icon('check')}שמירת הקנייה</button></div>
      </form>`;
  });

  // ---------- תקציב בהגדרות ----------
  LA.settingsTop(() => `<section class="card set"><h3>יעד חודשי לקניות</h3>
      <div class="f"><label for="s-budget">כמה רוצים להוציא בחודש, בשקלים</label><div class="money-in"><input id="s-budget" data-setting="budget" type="text" inputmode="numeric" dir="ltr" value="${esc(h.settings.budget || '')}"><b>₪</b></div></div></section>`);

  // בכרטיס מוצר: מתי קנינו וכמה שילמנו
  LA.detail('items', i => {
    refresh();
    const e = H.get(keyOf(i.name));
    if (!e) return '';
    return `<section class="section"><h2>מה שילמנו</h2><div class="card dues">${[...e.buys].reverse().slice(0, 6).map(b => `<div class="due"><span><b>${b.paid ? esc(price(b.paid)) : 'בלי מחיר'}${qtyText(b) ? ` · ${esc(b.unit === KG ? qtyText(b) : `כמות ${b.qty}`)}` : ''}</b><small>${esc(ago(b.when))}${b.paid && b.qty && b.qty !== 1 ? `, ${esc(price(b.paid / b.qty))} ${b.unit === KG ? 'לקילו' : 'ליחידה'}` : ''}</small></span></div>`).join('')}</div></section>`;
  });

  // בכרטיס קנייה: ההפרש מההערכה
  LA.detail('trips', t => {
    const d = Math.round(+t.total - +t.estimate);
    if (!(+t.estimate > 0) || !(+t.total > 0)) return '';
    return `<p class="muted" style="margin:14px 4px 0">${d === 0 ? 'שילמתם בדיוק לפי ההערכה.' : d > 0 ? `שילמתם ${esc(money(d))} יותר מההערכה.` : `שילמתם ${esc(money(-d))} פחות מההערכה.`}</p>`;
  });

  // ---------- אירועים ----------
  const root = document.getElementById('app');
  const find = id => items().find(i => i.id === id);
  let busy = false;
  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.store !== undefined) { ui.store = d.store; draw(); return; }
    if (d.wants !== undefined) { ui.want = !ui.want; draw(); return; }
    if (d.all !== undefined) { ui.all = true; draw(); return; }
    if (d.pick) { if (!ui.pick.delete(d.pick)) ui.pick.add(d.pick); draw(); return; }
    if (d.copy !== undefined) { copy(message()).then(ok => h.toast(ok ? 'הרשימה הועתקה. עכשיו מדביקים בוואטסאפ' : 'ההעתקה לא הצליחה בטלפון הזה')); return; }
    if (d.put || d.putall !== undefined || d.snooze) {
      if (busy) return;
      busy = true;
      guard(async () => {
        refresh();
        if (d.snooze) {
          const it = itemOf(d.snooze);
          if (it) await h.save('items', { ...it, snooze: plus(14) });
          else await h.save('items', { name: d.snooze, status: HAVE, always: false, want: false, qty: '', unit: '', dept: deptFor(d.snooze), store: 'סופר', price: '', note: '', snooze: plus(14) });
          draw(); h.toast('בסדר, לא נציע אותו בשבועיים הקרובים'); return;
        }
        const names = d.put ? [d.put] : [...ui.pick], done = [];
        for (const n of names) { done.push(await put({ name: n, qty: '', unit: '' })); ui.pick.delete(n); }
        if (d.putall !== undefined) location.hash = '#/x/shop'; else draw();
        setTimeout(() => h.toast(count(done.length, `${done[0].name} ברשימה`, 'מוצרים נכנסו לרשימה'), undoPut(done.reverse())), 40);
      }).finally(() => { busy = false; });
      return;
    }
    const i = find(d.tick || d.need || d.want || (d.q && d.id));
    if (!i || busy) return;
    busy = true;
    guard(async () => {
      if (d.tick) await h.save('items', { ...i, status: i.status === CART ? NEED : CART });
      else if (d.want) await h.save('items', { ...i, want: !i.want });
      else if (d.need) await h.save('items', { ...i, status: NEED, qty: '', unit: '', snooze: '' });
      else if (+d.q < 0 && !num(i.qty)) {
        const before = { ...i };
        await h.save('items', { ...i, status: HAVE });
        h.toast(`${i.name} ירד מהרשימה`, () => guard(async () => { await h.save('items', before); draw(); }));
      } else {
        // מוצר שנקנה במשקל עולה בחצאי קילו, השאר ביחידות. מתחת לראשון חוזרים ל"בלי כמות"
        const l = lastBuy(keyOf(i.name)), kg = num(i.qty) ? i.unit === KG : Boolean(l && l.unit === KG), step = kg ? .5 : 1;
        const q = Math.max(0, Math.round((num(i.qty) + step * +d.q) * 100) / 100);
        await h.save('items', { ...i, qty: q || '', unit: q && kg ? KG : '' });
      }
      draw();
      if (d.need) h.toast(`${i.name} ברשימה`);
    }).finally(() => { busy = false; });
  });

  root.addEventListener('submit', e => {
    const add = e.target.closest('[data-add]');
    if (add) {
      e.preventDefault();
      const v = add.n.value;
      if (!v.trim()) { add.n.focus(); return; }
      guard(async () => { await addText(v); root.querySelector('[data-add] input')?.focus({ preventScroll: true }); });
      return;
    }
    const fin = e.target.closest('[data-finish]');
    if (!fin) return;
    e.preventDefault();
    const bad = (id, text) => { const f = fin.querySelector(`[data-f="${id}"]`), er = f.querySelector('.err'); f.classList.toggle('bad', !!text); er.hidden = !text; er.textContent = text; return !!text; };
    const total = Number(fin.total.value.replace(/[^\d.]/g, ''));
    const link = fin.link.value.trim();
    const b1 = bad('total', total > 0 ? '' : 'כתבו כמה שילמתם');
    const b2 = bad('link', !link || /^https?:\/\/\S+$/.test(link) ? '' : 'הקישור צריך להתחיל ב-https');
    if (b1 || b2 || busy) return;
    busy = true;
    const btn = fin.querySelector('[type=submit]'); btn.disabled = true;
    const cart = finishItems().map(i => ({ ...i }));
    guard(async () => {
      const trip = await h.save('trips', { store: fin.store.value, when: today(), total, estimate: Math.round(sum(cart)) || '', photo: fin.photo.value, link, note: '', bought: cart.map(i => i.name + (qtyText(i) ? `, ${qtyText(i)}` : '')).join('\n'),
        lines: cart.map(i => ({ cat: i.dept, name: i.name, qty: num(i.qty), unit: i.unit === KG ? 'ק"ג' : "יח'", paid: 0 })) });
      for (const i of cart) await h.save('items', { ...i, status: HAVE, qty: '', unit: '', last: today() });
      ui.store = '';
      location.hash = '#/';
      setTimeout(() => h.toast('הקנייה נשמרה', () => guard(async () => { await h.remove('trips', trip.id); for (const i of cart) await h.save('items', i); h.render(); })), 40);
    }).finally(() => { busy = false; btn.disabled = false; });
  });

  // הדבקה של רשימה עם שורות: כל שורה היא מוצר
  root.addEventListener('paste', e => {
    if (!e.target.closest('[data-add]')) return;
    const t = (e.clipboardData || window.clipboardData).getData('text');
    if (!/\n/.test(t.trim())) return;
    e.preventDefault();
    e.target.value = [e.target.value.trim(), ...t.split(/\n+/).map(x => x.trim()).filter(Boolean)].filter(Boolean).join(', ');
  });
  window.addEventListener('hashchange', () => { ui.want = false; if (!location.hash.startsWith('#/x/more')) { ui.pick.clear(); ui.all = false; } });

  LA.onReady(() => h.render()); // מסך הבית המיוחד נטען אחרי הציור הראשון
})();
