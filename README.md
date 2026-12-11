# المذاق الملكي — Al Mazaq Al Malaki

موقع مخبوزات مصرية عربي RTL، mobile-first، مبني بـ Next.js (App Router) وTailwind CSS.

الموقع الحي على Vercel: https://al-mazaq-al-malaki.vercel.app
وGitHub Pages (https://momen1010.github.io/mazaq-malki/) يُنشر تلقائيًا عند كل push على `main` عبر `.github/workflows/deploy-pages.yml` (تصدير ثابت بـ `GITHUB_PAGES=true`)، بعد تفعيل Pages بمصدر **GitHub Actions** من إعدادات الريبو (Settings > Pages).

## التشغيل محليًا

```bash
npm install
npm run dev
```

ثم افتح http://localhost:3000

## البناء

```bash
npm run build
npm start
```

## الصفحات

- `/` الرئيسية: هيرو، الأكثر مبيعًا، الأقسام، قصة المخبز، توقيت الخبز، آراء العملاء
- `/menu` المنيو مع بحث وفلاتر وترتيب فوري (`?cat=bread|pastry|baqsamat|sweets|gateaux|honey`)
- `/product/[id]` صفحة المنتج: مكونات، وزن، سعرات، حجم وإضافات وكمية
- `/checkout` دفع تجريبي (ديمو) — الطلب يُرسل عبر واتساب، بدون دفع إلكتروني حقيقي
- `/track` تتبع الطلب برقمه عبر ٤ حالات مع محاكاة ديمو
- `/fino-daily` اشتراك طلب الفينو اليومي (قطع وأيام ووقت ومدة، إرسال واتساب)
- `/cake-designer` مصمم التورتة (حجم ونكهة وحشو وكتابة ومعاينة وسعر تقديري)
- `/gift-box` علبة الهدية الملكية (علب جاهزة بميزانية وباني مخصص يضيف للسلة)
- `/occasions` حجز المناسبات (باقات عيد ميلاد وسبوع وفرح ونموذج حجز واتساب)
- الرئيسية فيها إعادة آخر طلب بضغطة، مفضلة بالقلب، وبطاقة أختام نقاط المذاق الملكي (٥ طلبات = توصيل مجاني للطلب التالي، محفوظة على جهاز العميل)

السلة والطلبات تُحفظ في `localStorage`. التوصيل داخل مغاغة فقط بدون حد أدنى للطلب، برسوم ثابتة ١٥ ج.م، والعميل يكتب عنوانه بالتفصيل. الدفع كاش أو فودافون كاش أو إنستا باي، والطلب يُرسل واتساب (`lib/data.ts`).

## الألوان

`#EFD7A7` · `#C37960` · `#894E40` · `#EEE0B9` · `#9C634F`

## ملحوظات

- الفينو بـ٢ ج.م للقطعة، وأقل طلب ٥ قطع (١٠ ج.م)، وبعدها كل قطعة بسعرها (`minQty`/`perPiece` في `lib/data.ts`).
- الشعار في `components/Logo.tsx` ونسخة مستقلة في `public/logo.svg`، وهو الـ favicon أيضًا (`app/icon.svg`).
- صور الأصناف الجديدة من Wikimedia Commons (تراخيص حرة) ومحفوظة محليًا في `public/images` مع نسخ `.jpg.b64`.

## لوحة التحكم ونظام التصميم

لوحة التحكم على `/admin`، وبتفتح بحساب Google لصاحب الفرع فقط (`memo70931@gmail.com`). الطلبات بتتقرا من Firestore، والحالة بتتغير من اللوحة، وقواعد Firestore بتمنع أي حد تاني من القراءة أو التعديل.

### التوكنز

كل الألوان والقياسات في ملف واحد: `lib/admin-ds/tokens.ts`. الشاشات مش فيها أي لون أو مقاس مكتوب مباشرة، وكلها مبنية على المكوّنات تحت. التوكنز بتتحول لـ CSS variables على `[data-admin]` وبتتحقن في `app/admin/layout.tsx`.

| المجموعة | القيم |
| --- | --- |
| الألوان | `bg` `surface` `surfaceAlt` `ink` `muted` `line` `deep` `terra` `sand` `cream` `brown` `onDeep` `focus` `danger` + ألوان الحالات `new*` `preparing*` `out*` `done*` + `whatsapp` |
| الخطوط | `display` = Aref Ruqaa (عناوين) · `sans` = IBM Plex Sans Arabic (نصوص) |
| المقاسات الطباعية | `h1` `h2` `body` `small` `meta` `num` (أرقام بجدول ثابت) |
| المسافات | `xxs` 2 · `xs` 4 · `sm` 8 · `md` 12 · `lg` 16 · `xl` 24 · `xxl` 32 |
| الحواف | `sm` 8 · `md` 12 · `lg` 18 · `xl` 22 · `pill` 999 |
| الحدود | `width` 1px · `widthStrong` 2px |
| الظلال | `card` · `raised` · `focus` |
| الحركة | `fast` 120ms · `base` 180ms · `ease` |
| التخطيط | `pageMax` 1080 · `gutter` 12 · `tap` 44 |

الأرقام: عربية-هندية للمبالغ والعدادات (`toLocaleString("ar-EG")`)، ولاتينية لأرقام الموبايل.

### المكوّنات

كلها في `components/admin/`، وكل شاشة في اللوحة بتستخدمها بدل أي ستايل مباشر.

| المكوّن | الاستخدام |
| --- | --- |
| `Button` / `ButtonLink` | أزرار `primary` `secondary` `ghost` `danger` `whatsapp`، ومقاس `sm`، و`block` للعرض الكامل |
| `Field` + `Input` + `NumberInput` + `Select` | حقول النماذج، و`NumberInput` للأرقام اللاتينية |
| `Card` | السطح الأساسي لأي محتوى |
| `StatusChip` | شريحة حالة الطلب بألوان الحالة |
| `Tabs` | تبويبات أفقية بعدادات |
| `OrderRow` | كارت الطلب مع زر الخطوة الجاية |
| `Sheet` | مودال/شيت التفاصيل، بيقفل بـ Escape أو بالضغط بره |
| `EmptyState` | حالة مفيش بيانات |
| `StatTile` | بطاقة رقم في شاشة «النهاردة» |
| `AdminHeader` | عنوان الشاشة والتاريخ وزر الخروج |
| `BottomNav` | تنقل سفلي بين الطلبات/النهاردة/المنتجات/الإعدادات |

### تغيير الشكل

غيّر قيمة في `tokens.ts` وهتتغير في كل اللوحة. ممنوع إضافة لون أو مقاس جوه شاشة.

