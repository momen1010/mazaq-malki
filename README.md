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

السلة والطلبات تُحفظ في `localStorage`. التوصيل داخل مغاغة فقط بدون حد أدنى للطلب، برسوم ثابتة ١٥ ج.م، والعميل يكتب عنوانه بالتفصيل. الدفع كاش أو فودافون كاش أو إنستا باي، والطلب يُرسل واتساب (`lib/data.ts`).

## الألوان

`#EFD7A7` · `#C37960` · `#894E40` · `#EEE0B9` · `#9C634F`

## ملحوظات

- الفينو بـ٢ ج.م للقطعة، وأقل طلب ٥ قطع (١٠ ج.م)، وبعدها كل قطعة بسعرها (`minQty`/`perPiece` في `lib/data.ts`).
- الشعار في `components/Logo.tsx` ونسخة مستقلة في `public/logo.svg`، وهو الـ favicon أيضًا (`app/icon.svg`).
- صور الأصناف الجديدة من Wikimedia Commons (تراخيص حرة) ومحفوظة محليًا في `public/images` مع نسخ `.jpg.b64`.
