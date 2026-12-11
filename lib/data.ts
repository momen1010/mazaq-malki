export type CategoryId = "bread" | "pastry" | "sweets" | "gateaux" | "baqsamat" | "honey";
export interface Category { id: CategoryId; name: string; desc: string; img: string }
export interface Product {
  id: string; cat: CategoryId; name: string; desc: string; price: number;
  weight: string; cal: number; img: string; best?: boolean; tag?: string; ing: string;
  /** أقل كمية للطلب (الفينو: ٥ قطع) */ minQty?: number;
  /** السعر للقطعة الواحدة */ perPiece?: boolean;
}

export const CATS: Category[] = [
  { id: "bread", name: "فينو وشامي", desc: "فينو طازج بالقطعة وعيش شامي طري", img: "/images/fino.jpg" },
  { id: "pastry", name: "معجنات", desc: "فطير وباتيه وكرواسون بالزبدة", img: "/images/cat-pastry.jpg" },
  { id: "baqsamat", name: "بقسماط ومنين", desc: "بقسماط بالسمسم ومنين بالعجوة وسادة", img: "/images/baqsamat.jpg" },
  { id: "sweets", name: "كيك وحلويات", desc: "شرقي وغربي على أصوله", img: "/images/cat-sweets.jpg" },
  { id: "gateaux", name: "جاتوه وتورتة", desc: "جاتوه شوكولاتة وفواكه وتورتة للمناسبات", img: "/images/torte.jpg" },
  { id: "honey", name: "عسل ومكسرات", desc: "عسل نحل طبيعي ومكسرات مختارة", img: "/images/honey.jpg" },
];

export const PRODUCTS: Product[] = [
  { id: "fino", cat: "bread", name: "فينو بالسمسم", desc: "فينو طري هش بوجه دهبي وسمسم محمّص، مثالي للسندويتشات والمدرسة. السعر للقطعة وأقل طلب ٥ قطع.", price: 2, weight: "القطعة — ٨٠ جم تقريبًا • أقل طلب ٥ قطع (١٠ ج.م)", cal: 210, img: "/images/fino.jpg", best: true, tag: "٢ ج.م للقطعة", ing: "دقيق فاخر، لبن، زبدة، سمسم، خميرة، سكر، ملح", minQty: 5, perPiece: true },
  { id: "shami", cat: "bread", name: "عيش شامي طري", desc: "رقيق ومرن، بيتلف حوالين الشاورما والفلافل من غير ما يتقطع.", price: 30, weight: "عبوة ٨ أرغفة — ٤٠٠ جم", cal: 170, img: "/images/shami.jpg", ing: "دقيق أبيض، خميرة، زيت نباتي، ملح، ماء" },
  { id: "croissant", cat: "pastry", name: "كرواسون بالزبدة", desc: "طبقات رقيقة بتتفتت في البق، بزبدة طبيعية وتخمير بطيء.", price: 55, weight: "قطعة — ٩٠ جم", cal: 320, img: "/images/croissant.jpg", best: true, tag: "الأكثر مبيعًا", ing: "دقيق، زبدة طبيعية، لبن، خميرة، سكر، ملح" },
  { id: "feteer", cat: "pastry", name: "فطير مشلتت بالسمن البلدي", desc: "فطيرة مورّقة طبقة فوق طبقة، تتاكل بالعسل الأسود والجبنة القديمة.", price: 180, weight: "فطيرة كاملة — ٨٠٠ جم", cal: 1450, img: "/images/feteer.jpg", best: true, tag: "توقيع الفرن", ing: "دقيق، سمن بلدي، ماء، ملح، سكر" },
  { id: "cheese", cat: "pastry", name: "باتيه بالجبنة", desc: "عجينة قطنية محشية جبنة بيضاء بالنعناع، دهبي من بره وطري من جوه.", price: 48, weight: "قطعة — ١٢٠ جم", cal: 340, img: "/images/cheese.jpg", ing: "دقيق، جبنة بيضاء، نعناع، زبدة، لبن، خميرة" },
  { id: "manakish", cat: "pastry", name: "مناقيش زعتر بزيت الزيتون", desc: "عجينة رقيقة على الحجر، زعتر بلدي وزيت زيتون بكر.", price: 65, weight: "قطعة — ١٨٠ جم", cal: 410, img: "/images/manakish.jpg", ing: "دقيق، زعتر، زيت زيتون، سمسم، خميرة، ملح" },
  { id: "orangecake", cat: "sweets", name: "كيكة البرتقال", desc: "كيكة إسفنجية بعصير برتقال فريش وبشر قشر، خفيفة وريحتها تملا البيت.", price: 220, weight: "قالب كامل — ١ كجم", cal: 2600, img: "/images/orangecake.jpg", ing: "دقيق، بيض بلدي، برتقال، زبدة، سكر، فانيليا" },
  { id: "basbousa", cat: "sweets", name: "بسبوسة بالمكسرات", desc: "سميد دهبي مشرّب شربات خفيف، وعلى الوش بندق ولوز محمّص.", price: 160, weight: "صينية نصف كيلو — ٥٠٠ جم", cal: 1750, img: "/images/basbousa.jpg", ing: "سميد، سمن بلدي، زبادي، سكر، مكسرات، جوز هند" },
  { id: "kunafa", cat: "sweets", name: "كنافة بالقشطة والفستق", desc: "شعيرات مقرمشة وقلب قشطة بيسيح، وفستق حلبي على الوش.", price: 240, weight: "صينية نصف كيلو — ٥٠٠ جم", cal: 1900, img: "/images/kunafa.jpg", best: true, tag: "الأكثر مبيعًا", ing: "كنافة شعر، قشطة، سمن بلدي، فستق، شربات" },
  { id: "gateaux-choco", cat: "gateaux", name: "جاتوه شوكولاتة", desc: "طبقات إسفنج شوكولاتة وكريمة غنية وجناش لامع، قطعة تليق بآخر اليوم.", price: 45, weight: "قطعة — ١٢٠ جم", cal: 420, img: "/images/gateaux-choco.jpg", best: true, tag: "جديد", ing: "دقيق، كاكاو، بيض، كريمة، شوكولاتة، سكر، زبدة" },
  { id: "gateaux-fruit", cat: "gateaux", name: "جاتوه فواكه بالكريمة", desc: "إسفنج فانيليا خفيف وكريمة طازجة وفواكه موسمية على الوش.", price: 50, weight: "قطعة — ١٢٠ جم", cal: 380, img: "/images/gateaux-fruit.jpg", ing: "دقيق، بيض، كريمة طازجة، فواكه موسمية، سكر، فانيليا" },
  { id: "torte", cat: "gateaux", name: "تورتة المذاق الملكي", desc: "تورتة احتفالية بالكريمة والفواكه، بتتعمل بالطلب للمناسبات وأعياد الميلاد.", price: 450, weight: "تورتة كاملة قطر ٢٤ سم — ١٫٤ كجم تقريبًا", cal: 4200, img: "/images/torte.jpg", tag: "بالطلب", ing: "دقيق، بيض، كريمة، فواكه، سكر، زبدة، فانيليا" },
  { id: "baqsamat", cat: "baqsamat", name: "بقسماط بالسمسم", desc: "أصابع بقسماط مقرمشة بالسمسم المحمّص، رفيق الشاي والجبنة الرسمي.", price: 70, weight: "عبوة — ٥٠٠ جم", cal: 2100, img: "/images/baqsamat.jpg", best: true, ing: "دقيق، سمسم، زيت نباتي، خميرة، ملح، سكر" },
  { id: "menin-agwa", cat: "baqsamat", name: "منين بالعجوة", desc: "منين مصري أصيل محشي عجوة تمر بالقرفة، طري وريحته تفتح النفس.", price: 90, weight: "عبوة — ٥٠٠ جم", cal: 1950, img: "/images/menin-agwa.jpg", tag: "جديد", ing: "دقيق، عجوة تمر، سمن، سمسم، قرفة، خميرة، سكر" },
  { id: "menin-plain", cat: "baqsamat", name: "منين سادة بالسمسم", desc: "منين سادة خفيف بوش سمسم دهبي، حلو مع الشاي أو الجبنة.", price: 75, weight: "عبوة — ٥٠٠ جم", cal: 2000, img: "/images/menin-plain.jpg", ing: "دقيق، سمن، سمسم، لبن، خميرة، سكر، ملح" },
  { id: "honey-bee", cat: "honey", name: "عسل نحل طبيعي", desc: "عسل نحل طبيعي صافي من مناحل مختارة، قوام تقيل وطعم غني.", price: 250, weight: "برطمان — ٥٠٠ جم", cal: 1520, img: "/images/honey.jpg", tag: "جديد", ing: "عسل نحل طبيعي ١٠٠٪" },
  { id: "honey-nuts", cat: "honey", name: "عسل بالمكسرات", desc: "عسل نحل طبيعي مليان مكسرات محمّصة: لوز وبندق وكاجو وعين جمل.", price: 320, weight: "برطمان — ٥٠٠ جم", cal: 2300, img: "/images/honey-nuts.jpg", ing: "عسل نحل طبيعي، لوز، بندق، كاجو، عين جمل" },
  { id: "mixed-nuts", cat: "honey", name: "مكسرات مشكلة محمّصة", desc: "تشكيلة مكسرات مختارة محمّصة على خفيف: لوز وبندق وكاجو وفستق.", price: 380, weight: "عبوة — ٥٠٠ جم", cal: 3000, img: "/images/mixed-nuts.jpg", ing: "لوز، بندق، كاجو، فستق، عين جمل، ملح خفيف" },
  { id: "ommali", cat: "sweets", name: "أم علي بالمكسرات", desc: "رقائق محمّصة في لبن سخن وقشطة، تتقدم مولّعة من الفرن.", price: 75, weight: "طاجن فردي — ٣٠٠ جم", cal: 620, img: "/images/ommali.jpg", ing: "رقائق، لبن، قشطة، مكسرات، زبيب، سكر، فانيليا" },
];

export const byId = (id: string) => PRODUCTS.find((p) => p.id === id);
export const catName = (id: string) => CATS.find((c) => c.id === id)?.name ?? id;

export const SIZES = [
  { id: "std", name: "الحجم العادي", mult: 1 },
  { id: "large", name: "حجم عائلي ×١٫٦", mult: 1.6 },
];
export const EXTRAS = [
  { id: "sesame", name: "سمسم زيادة", price: 5 },
  { id: "honey", name: "عسل أسود", price: 15 },
  { id: "cheese-old", name: "جبنة قديمة", price: 20 },
  { id: "nuts", name: "مكسرات زيادة", price: 25 },
];
export const DELIVERY_CITY = "مغاغة";
export const DELIVERY_FEE = 15;
export const PAYMENT_PHONE = "01119346488";
export const WHATSAPP_NUMBER = "201119346488";
export const REVIEWS = [
  { name: "أم يوسف", area: "مغاغة", stars: 5, text: "الفينو بييجي سخن وطري لدرجة إنه بيتبخّر في الكيس. بقالي سنتين بطلب كل جمعة، والفطير المشلتت عندهم زي بتاع جدتي بالظبط." },
  { name: "كريم سامي", area: "مغاغة", stars: 5, text: "طلبت كنافة بالقشطة لعزومة، وصلت في ٤٠ دقيقة ولسه بتتشدّ. السعر مقابل الجودة ممتاز، والتتبع على الموقع دقيق." },
  { name: "منى عبد الرحمن", area: "مغاغة", stars: 4, text: "الكرواسون طبقاته تحفة والفينو بالسمسم بقى أساسي في لانش بوكس الأولاد. والتوصيل داخل مغاغة سريع." },
];
export const SCHEDULE = [
  { h: 7, label: "٧:٠٠ صباحًا", what: "فينو وشامي الفطار" },
  { h: 12, label: "١٢:٠٠ ظهرًا", what: "معجنات ومناقيش الغدا" },
  { h: 17, label: "٥:٠٠ مساءً", what: "جاتوه وكيك وحلويات العصاري" },
  { h: 20, label: "٨:٠٠ مساءً", what: "خبز العشا والكنافة السخنة" },
];
export const ORDER_STATUSES = ["اتستلم", "في الفرن", "خرج للتوصيل", "اتسلم"];
export const money = (n: number) => `${Math.round(n).toLocaleString("ar-EG")} ج.م`;
