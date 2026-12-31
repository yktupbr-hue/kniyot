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
        { id: 'qty', label: 'כמות', type: 'number', default: 1 },
        { id: 'dept', label: 'מחלקה', type: 'select', options: window.HOME_SHOP.depts, default: 'אחר' },
        { id: 'store', label: 'איפה קונים', type: 'select', options: window.HOME_SHOP.stores, default: 'סופר' },
        { id: 'price', label: 'מחיר ליחידה, בערך', type: 'money' },
        { id: 'note', label: 'הערה (סוג, חברה, גודל)', type: 'text' }
      ]
    },
    {
      id: 'trips', label: 'קניות', item: 'קנייה', icon: 'wallet',
      title: 'store', subtitle: 'note', date: 'when', money: 'total',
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
    { label: 'כמה הוצאנו החודש, מתוך התקציב', table: 'trips', sum: 'total', period: 'month' },
    { label: 'כמה מוצרים ברשימה, וכמה זה אמור לעלות', table: 'items', count: { status: 'צריך' } },
    { label: 'מוצרים קבועים שאולי חסרים', table: 'items', count: { status: 'יש בבית' } }
  ] },
  automations: [
    { label: 'מוצר חדש נכנס לבד למחלקה הנכונה', status: 'פעיל' },
    { label: 'תזכורת למוצרים קבועים שלא נמצאים ברשימה', status: 'פעיל' },
    { label: 'בסוף הקנייה הרשימה מתנקה והסכום נרשם בתקציב', status: 'פעיל' },
    { label: 'שני הטלפונים מתעדכנים מאותה רשימה (אחרי חיבור לענן)', status: 'בהמשך' },
    { label: 'מחירי רמי לוי מתעדכנים כל יום', status: 'בהמשך' },
    { label: 'קריאת חשבונית מקישור', status: 'בהמשך' }
  ],

  // דוגמאות בלבד, גם המחירים. נמחקות בלחיצה אחת בהגדרות
  samples: {
    items: [
      { id: 'i1', name: 'עגבניות', status: 'צריך', always: true, qty: 2, dept: 'פירות וירקות', store: 'סופר', price: 7, note: 'קילו' },
      { id: 'i2', name: 'מלפפונים', status: 'צריך', always: true, qty: 2, dept: 'פירות וירקות', store: 'סופר', price: 6, note: 'קילו' },
      { id: 'i3', name: 'חלב', status: 'צריך', always: true, qty: 3, dept: 'חלב וביצים', store: 'סופר', price: 7, note: '3%' },
      { id: 'i4', name: 'ביצים', status: 'בעגלה', always: true, qty: 1, dept: 'חלב וביצים', store: 'סופר', price: 14, note: 'תבנית L' },
      { id: 'i5', name: 'אורז', status: 'צריך', always: false, qty: 1, dept: 'יבשים ושימורים', store: 'סופר', price: 10 },
      { id: 'i6', name: 'סבון כלים', status: 'צריך', always: false, qty: 1, dept: 'ניקיון', store: 'סופר' },
      { id: 'i7', name: 'חלות', status: 'צריך', always: true, qty: 2, dept: 'לחם ומאפים', store: 'מאפייה', price: 12, note: 'לשבת' },
      { id: 'i8', name: 'עוף', status: 'יש בבית', always: true, qty: 1, dept: 'בשר ודגים', store: 'קצב', price: 45 },
      { id: 'i9', name: 'נייר טואלט', status: 'יש בבית', always: true, qty: 1, dept: 'ניקיון', store: 'סופר', price: 35 },
      { id: 'i10', name: 'קפה', status: 'יש בבית', always: true, qty: 1, dept: 'יבשים ושימורים', store: 'סופר', price: 25 }
    ],
    trips: [
      { id: 't1', store: 'סופר', when: 'today', total: 412, estimate: 390, note: 'קנייה שבועית' },
      { id: 't2', store: 'ירקן', when: '-3d', total: 86 },
      { id: 't3', store: 'קצב', when: '-6d', total: 174, estimate: 180 },
      { id: 't4', store: 'סופר', when: '-8d', total: 455, estimate: 430, note: 'קנייה שבועית' },
      { id: 't5', store: 'מאפייה', when: '-13d', total: 38 },
      { id: 't6', store: 'סופר', when: '-35d', total: 498 }
    ]
  }
};
