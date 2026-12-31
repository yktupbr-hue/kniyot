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

  const items = () => h.rows.items || [];
  const trips = () => h.rows.trips || [];
  const by = s => items().filter(i => i.status === s);
  const qty = i => Math.max(1, +i.qty || 1);
  const sum = list => list.reduce((a, i) => a + (+i.price || 0) * qty(i), 0);
  const noPrice = list => list.filter(i => !(+i.price > 0)).length;
  const today = () => new Date().toLocaleDateString('sv-SE');
  const monthTrips = () => trips().filter(t => String(t.when || '').slice(0, 7) === today().slice(0, 7));
  const budget = () => Math.max(0, +String(h.settings.budget || '').replace(/[^\d.]/g, '') || 0);
  const count = (n, one, many) => n === 1 ? one : `${n} ${many}`;

  const ui = { store: '' };
  const guard = async fn => { try { await fn(); } catch (e) { h.toast(e.message || 'השמירה נכשלה, נסו שוב'); } };

  // ציור מחדש בלי לקפוץ לראש המסך: חשוב כשמסמנים מוצרים בזה אחר זה
  function draw() { const y = window.scrollY; h.render(); window.scrollTo(0, y); }

  const addForm = ph => `<form class="add" data-add>
      <input name="n" list="common" autocomplete="off" enterkeyhint="done" placeholder="${ph}" aria-label="הוספת מוצר לרשימה">
      <button class="add__b" aria-label="הוספה">${icon('plus')}</button>
      <datalist id="common">${[...new Set([...items().map(i => i.name), ...NAMES])].map(n => `<option value="${esc(n)}">`).join('')}</datalist>
    </form>`;

  async function addItem(text) {
    // "חלב 3" או "3 חלב" = כמות 3. "חלב 3%" נשאר שם
    let name = norm(text), q = 0, m;
    if ((m = name.match(/^(\d{1,2})\s+(\D.*)$/))) { q = +m[1]; name = m[2]; }
    else if ((m = name.match(/^(.*\D)\s+(\d{1,2})$/))) { q = +m[2]; name = m[1].trim(); }
    if (!name) return;
    const old = items().find(i => norm(i.name) === name);
    if (old) {
      const was = old.status;
      await h.save('items', { ...old, status: NEED, qty: q || old.qty || 1 });
      h.render(); h.toast(was === NEED ? `${old.name} כבר ברשימה` : `${old.name} ברשימה`);
    } else {
      const dept = deptOf(name);
      const store = ui.store || 'סופר';
      await h.save('items', { name, status: NEED, always: false, qty: q || 1, dept, store, price: '', note: '' });
      h.render(); h.toast(`${name} ברשימה · ${dept}`);
    }
  }

  // ---------- בית ----------
  LA.view('home', () => {
    const need = by(NEED), cart = by(CART), open = [...need, ...cart];
    const est = sum(open), miss = noPrice(open);
    const spent = monthTrips().reduce((a, t) => a + (+t.total || 0), 0), b = budget(), left = b - spent;
    const pct = b ? Math.min(100, Math.round(spent / b * 100)) : 0;
    const maybe = items().filter(i => i.always && i.status === HAVE).sort((x, y) => String(x.last || '') < String(y.last || '') ? -1 : 1).slice(0, 12);
    const month = new Date().toLocaleDateString('he-IL', { month: 'long' });
    return `${h.top(h.settings.name || window.BLUEPRINT.name, new Date().toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' }))}
      ${addForm('מה חסר בבית?')}
      <div class="kpis kpis--home">
        <a class="kpi" href="#/x/shop"><b>${open.length ? count(need.length, 'מוצר אחד', 'מוצרים') : 'הרשימה ריקה'}</b>
          <span>${open.length ? `${est ? `בערך ${esc(money(est))}` : 'עוד אין מחירים'}${miss && est ? `, ${count(miss, 'מוצר אחד', 'מוצרים')} בלי מחיר` : ''}${cart.length ? ` · ${count(cart.length, 'אחד', '').trim()} כבר בעגלה` : ''}` : 'כתבו למעלה מה חסר'}</span>
          ${open.length ? `<span class="go">${icon('list')}לרשימה</span>` : ''}</a>
        <a class="kpi kpi--wide" href="${b ? '#/t/trips' : '#/settings'}"><span>הוצאות ${esc(month)}</span><b>${esc(money(spent))}</b>
          ${b ? `<i class="bar ${left < 0 ? 'over' : ''}"><i style="width:${pct}%"></i></i><span>${left >= 0 ? `נשארו ${esc(money(left))} מתוך ${esc(money(b))}` : `חריגה של ${esc(money(-left))} מהתקציב`}</span>` : '<span>לחצו כדי לקבוע תקציב חודשי</span>'}</a>
      </div>
      <section class="section"><div class="section__head"><h2>אולי חסר?</h2><a href="#/t/items">כל המוצרים</a></div>
        ${maybe.length ? `<p class="muted">מוצרים קבועים שלא ברשימה. לחיצה מוסיפה.</p><div class="wrapchips">${maybe.map(i => `<button class="chip-btn" data-need="${esc(i.id)}">${icon('plus')}${esc(i.name)}</button>`).join('')}</div>`
          : `<div class="empty"><b>אין מה להזכיר</b>מוצר שמסומן "קונים אותו קבוע" יופיע כאן כשהוא לא ברשימה.</div>`}
      </section>`;
  });

  // ---------- הרשימה ----------
  LA.view('shop', () => {
    const all = [...by(NEED), ...by(CART)];
    const used = stores.filter(s => all.some(i => (i.store || 'סופר') === s));
    if (ui.store && !used.includes(ui.store)) ui.store = '';
    const list = ui.store ? all.filter(i => (i.store || 'סופר') === ui.store) : all;
    const need = list.filter(i => i.status === NEED), cart = list.filter(i => i.status === CART);
    const row = i => `<div class="row ${i.status === CART ? 'in' : ''}">
        <button class="row__tick" data-tick="${esc(i.id)}" aria-pressed="${i.status === CART}"><span class="row__box">${icon('check')}</span>
          <span class="row__t"><b>${esc(i.name)}</b>${i.note || (!ui.store && i.store && i.store !== 'סופר') ? `<small>${esc([i.note, !ui.store && i.store !== 'סופר' ? i.store : ''].filter(Boolean).join(' · '))}</small>` : ''}</span></button>
        ${i.status === CART ? `<em>${qty(i) > 1 ? '×' + qty(i) : ''}</em>` : `<span class="row__q"><button data-q="1" data-id="${esc(i.id)}" aria-label="עוד ${esc(i.name)}">+</button><b>${qty(i)}</b><button data-q="-1" data-id="${esc(i.id)}" aria-label="${qty(i) > 1 ? 'פחות' : 'הסרה מהרשימה:'} ${esc(i.name)}">${qty(i) > 1 ? '−' : icon('trash')}</button></span>`}
      </div>`;
    const known = d => depts.includes(d) ? d : 'אחר';
    const groups = depts.map(d => [d, need.filter(i => known(i.dept) === d)]).filter(x => x[1].length);
    const est = sum(list), miss = noPrice(list);
    return `${h.top('הרשימה', list.length ? `${est ? `בערך ${money(est)}` : 'עוד אין מחירים'}${miss && est ? `, ${miss} בלי מחיר` : ''}` : '')}
      ${addForm('הוספה לרשימה')}
      ${used.length > 1 ? `<div class="chips"><button class="chip-btn ${ui.store ? '' : 'on'}" data-store="">הכול <em>${all.length}</em></button>${used.map(s => `<button class="chip-btn ${ui.store === s ? 'on' : ''}" data-store="${esc(s)}">${esc(s)} <em>${all.filter(i => (i.store || 'סופר') === s).length}</em></button>`).join('')}</div>` : ''}
      ${groups.map(([d, l]) => `<section class="dept"><h2>${esc(d)} <em>${l.length}</em></h2><div class="card">${l.map(row).join('')}</div></section>`).join('')}
      ${cart.length ? `<section class="dept dept--in"><h2>בעגלה <em>${cart.length}</em></h2><div class="card">${cart.map(row).join('')}</div></section>` : ''}
      ${!list.length ? `<div class="empty" style="margin-top:20px"><b>הרשימה ריקה</b>כתבו למעלה מה חסר, או הוסיפו מוצרים קבועים ממסך הבית.</div>` : ''}
      ${!need.length && cart.length ? '<p class="muted done">הכול בעגלה. אפשר ללכת לקופה.</p>' : ''}
      ${cart.length ? `<a class="fab" href="#/x/finish">${icon('check')}סיימנו לקנות</a>` : ''}`;
  });

  // ---------- סיום קנייה ----------
  const finishItems = () => by(CART).filter(i => !ui.store || (i.store || 'סופר') === ui.store);
  LA.view('finish', () => {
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
  LA.settingsTop(() => `<section class="card set"><h3>תקציב חודשי לקניות</h3>
      <div class="f"><label for="s-budget">כמה רוצים להוציא בחודש, בשקלים</label><div class="money-in"><input id="s-budget" data-setting="budget" type="text" inputmode="numeric" dir="ltr" value="${esc(h.settings.budget || '')}"><b>₪</b></div></div></section>`);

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
    const i = find(d.tick || d.need || (d.q && d.id));
    if (!i || busy) return;
    busy = true;
    guard(async () => {
      if (d.tick) await h.save('items', { ...i, status: i.status === CART ? NEED : CART });
      else if (d.need) { await h.save('items', { ...i, status: NEED }); }
      else if (+d.q < 0 && qty(i) === 1) {
        const before = { ...i };
        await h.save('items', { ...i, status: HAVE });
        h.toast(`${i.name} ירד מהרשימה`, () => guard(async () => { await h.save('items', before); draw(); }));
      } else await h.save('items', { ...i, qty: qty(i) + +d.q });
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
      guard(async () => { await addItem(v); root.querySelector('[data-add] input')?.focus({ preventScroll: true }); });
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
      const trip = await h.save('trips', { store: fin.store.value, when: today(), total, estimate: Math.round(sum(cart)) || '', photo: fin.photo.value, link, note: '', bought: cart.map(i => i.name + (qty(i) > 1 ? ` ×${qty(i)}` : '')).join('\n') });
      for (const i of cart) await h.save('items', { ...i, status: HAVE, last: today() });
      ui.store = '';
      location.hash = '#/';
      setTimeout(() => h.toast('הקנייה נשמרה', () => guard(async () => { await h.remove('trips', trip.id); for (const i of cart) await h.save('items', i); h.render(); })), 40);
    }).finally(() => { busy = false; btn.disabled = false; });
  });

  LA.onReady(() => h.render()); // מסך הבית המיוחד נטען אחרי הציור הראשון
})();
