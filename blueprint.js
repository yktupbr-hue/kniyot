// מבנה האפליקציה: הקניות לבית של טל ואשתו.
// הרשימה עצמה היא טבלת המוצרים: "צריך" = ברשימה, "בעגלה" = סומן בחנות, "יש בבית" = לא צריך כרגע.
window.HOME_SHOP = {
  // סדר המחלקות הוא סדר ההליכה בסופר
  depts: ['פירות וירקות', 'לחם ומאפים', 'חלב וביצים', 'בשר ודגים', 'קפואים', 'יבשים ושימורים', 'חטיפים ומתוקים', 'שתייה', 'ניקיון', 'טיפוח ותינוקות', 'אחר'],
  stores: ['סופר', 'ירקן', 'קצב', 'מאפייה', 'מכולת']
};
window.BLUEPRINT = {
  id: 'home-shopping',
  name: 'הקניות שלנו',
  purpose: 'רשימת קניות אחת לשניכם: לא שוכחים, לא הולכים הלוך ושוב בסופר, ויודעים כמה הוצאתם החודש.',
  owner: '',
  style: 'playful-blocks',
  styleOptions: ['playful-blocks', 'clean-pro', 'bold-dark'],
  brand: { accent: '#2F7D4F', logo: '' },
  styleAccents: { 'playful-blocks': '#2F7D4F', 'clean-pro': '#0E7A5F', 'bold-dark': '#B9E769', 'soft-air': '#3F7D6A', 'school-soft': '#6C4CF1' },
  roles: [{ id: 'owner', label: 'שניכם', can: 'רואים ועורכים הכול, כל אחד מהטלפון שלו' }],

  tables: [
    {
      id: 'items', label: 'מוצרים', item: 'מוצר', gender: 'm', icon: 'box',
      title: 'name', subtitle: 'dept', status: 'status', money: 'price',
      fields: [
        { id: 'name', label: 'שם המוצר', type: 'text', required: true },
        { id: 'status', label: 'מצב', type: 'status', options: [
          { v: 'צריך', color: 'orange' }, { v: 'בעגלה', color: 'blue' }, { v: 'יש בבית', color: 'green', done: true }
        ] },
        { id: 'always', label: 'קונים אותו קבוע', type: 'checkbox' },
        { id: 'want', label: 'לא חייבים, סתם בא לי', type: 'checkbox' },
        { id: 'qty', label: 'כמות (אפשר להשאיר ריק)', type: 'number' },
        { id: 'unit', label: 'הכמות היא', type: 'select', options: ['יחידות', 'קילו'] },
        { id: 'dept', label: 'מחלקה', type: 'select', options: window.HOME_SHOP.depts, default: 'אחר' },
        { id: 'store', label: 'איפה קונים', type: 'select', options: window.HOME_SHOP.stores, default: 'סופר' },
        { id: 'price', label: 'מחיר (רק אם רוצים לקבוע לבד)', type: 'money' },
        { id: 'note', label: 'הערה (סוג, חברה, גודל)', type: 'text' }
      ]
    },
    {
      id: 'trips', label: 'קניות', item: 'קנייה', icon: 'wallet',
      title: 'store', subtitle: 'note', date: 'when', money: 'total', newestFirst: true,
      listTop: '<a class="btn btn--primary more" href="#/x/receipt">קבלה דיגיטלית מרמי לוי</a>',
      fields: [
        { id: 'store', label: 'איפה', type: 'select', options: window.HOME_SHOP.stores, required: true, default: 'סופר' },
        { id: 'when', label: 'תאריך', type: 'date', required: true, default: 'today' },
        { id: 'total', label: 'כמה שילמנו', type: 'money', required: true },
        { id: 'estimate', label: 'כמה הערכנו מראש', type: 'money' },
        { id: 'photo', label: 'צילום החשבונית', type: 'photo' },
        { id: 'link', label: 'קישור לחשבונית', type: 'text' },
        { id: 'bought', label: 'מה קנינו', type: 'longtext' },
        { id: 'note', label: 'הערה', type: 'text' }
      ]
    }
  ],

  extraNav: [
    { view: 'shop', label: 'רשימה', icon: 'list', about: 'הרשימה לפי מחלקות. נגיעה במוצר = נכנס לעגלה' }
  ],
  navOrder: ['shop', 'items', 'trips'],
  dashboard: { kpis: [
    { label: 'כמה הוצאנו החודש, מתוך היעד', table: 'trips', sum: 'total', period: 'month' },
    { label: 'כמה מוצרים ברשימה, וכמה זה אמור לעלות', table: 'items', count: { status: 'צריך' } },
    { label: 'מוצרים קבועים שאולי חסרים', table: 'items', count: { status: 'יש בבית' } }
  ] },
  automations: [
    { label: 'מוצר חדש נכנס לבד למחלקה הנכונה', status: 'פעיל' },
    { label: 'תזכורת למוצרים קבועים שלא נמצאים ברשימה', status: 'פעיל' },
    { label: 'בסוף הקנייה הרשימה מתנקה והסכום נרשם בהוצאות החודש', status: 'פעיל' },
    { label: 'שני הטלפונים מתעדכנים מאותה רשימה', status: 'פעיל' },
    { label: 'הערכת עלות לפי מה ששילמתם בפעם הקודמת', status: 'פעיל' },
    { label: 'הצעה למוצרים שעומדים להיגמר', status: 'פעיל' },
    { label: 'קריאת קבלה דיגיטלית של רמי לוי, בהעתקה והדבקה', status: 'פעיל' }
  ],

  // דוגמאות בלבד, גם המחירים. נמחקות בלחיצה אחת בהגדרות
  demo: 2,
  samples: {
    items: [
      { id: 'i1', name: 'עגבניות', status: 'צריך', always: true, qty: '', dept: 'פירות וירקות', store: 'סופר' },
      { id: 'i2', name: 'מלפפונים', status: 'צריך', always: true, qty: 1.5, unit: 'קילו', dept: 'פירות וירקות', store: 'סופר' },
      { id: 'i3', name: 'חלב', status: 'צריך', always: true, qty: 3, dept: 'חלב וביצים', store: 'סופר', note: '3%' },
      { id: 'i4', name: 'ביצים', status: 'בעגלה', always: true, qty: '', dept: 'חלב וביצים', store: 'סופר' },
      { id: 'i5', name: 'שוקולד', status: 'צריך', want: true, qty: '', dept: 'חטיפים ומתוקים', store: 'סופר' },
      { id: 'i6', name: 'סבון כלים', status: 'צריך', qty: '', dept: 'ניקיון', store: 'סופר' },
      { id: 'i7', name: 'חלות', status: 'צריך', always: true, qty: 2, dept: 'לחם ומאפים', store: 'מאפייה', price: 12, note: 'לשבת' },
      { id: 'i10', name: 'קפה', status: 'יש בבית', always: true, qty: '', dept: 'יבשים ושימורים', store: 'סופר' }
    ],
    trips: [
      { id: 't1', store: 'סופר', when: '-9d', total: 212, estimate: 200, note: 'דוגמה', lines: [
        { cat: 'פירות וירקות', name: 'עגבניות', qty: 2, unit: 'ק"ג', paid: 13.8 }, { cat: 'פירות וירקות', name: 'מלפפונים', qty: 1.5, unit: 'ק"ג', paid: 8.9 }, { cat: 'פירות וירקות', name: 'בננות', qty: 1.2, unit: 'ק"ג', paid: 9.5 },
        { cat: 'חלב וביצים', name: 'חלב', qty: 4, unit: "יח'", paid: 28.8 }, { cat: 'חלב וביצים', name: 'ביצים', qty: 1, unit: "יח'", paid: 13.9 }, { cat: 'חלב וביצים', name: 'קוטג׳', qty: 2, unit: "יח'", paid: 11.8 },
        { cat: 'לחם ומאפים', name: 'לחם', qty: 1, unit: "יח'", paid: 8.3 }, { cat: 'בשר ודגים', name: 'חזה עוף', qty: 1.5, unit: 'ק"ג', paid: 52 }, { cat: 'חטיפים ומתוקים', name: 'שוקולד', qty: 2, unit: "יח'", paid: 13 }] },
      { id: 't2', store: 'סופר', when: '-18d', total: 189, estimate: 195, note: 'דוגמה', lines: [
        { cat: 'פירות וירקות', name: 'בננות', qty: 1.1, unit: 'ק"ג', paid: 8.7 }, { cat: 'חלב וביצים', name: 'חלב', qty: 4, unit: "יח'", paid: 28.8 }, { cat: 'חלב וביצים', name: 'קוטג׳', qty: 2, unit: "יח'", paid: 11.8 },
        { cat: 'לחם ומאפים', name: 'לחם', qty: 1, unit: "יח'", paid: 8.3 }, { cat: 'ניקיון', name: 'נייר טואלט', qty: 1, unit: "יח'", paid: 35 }, { cat: 'יבשים ושימורים', name: 'אורז', qty: 2, unit: "יח'", paid: 19.8 }] },
      { id: 't3', store: 'ירקן', when: '-3d', total: 86 },
      { id: 't6', store: 'סופר', when: '-35d', total: 498 }
    ]
  }
};
