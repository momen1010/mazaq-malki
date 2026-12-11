import Image from "next/image";
import Link from "next/link";
import BakeSchedule from "@/components/BakeSchedule";
import ProductCard from "@/components/ProductCard";
import ServicesSection from "@/components/ServicesSection";
import HomeExtras from "@/components/HomeExtras";
import { LogoFull } from "@/components/Logo";
import { CATS, PRODUCTS, REVIEWS } from "@/lib/data";
import { asset } from "@/lib/asset";

const STRIP = ["طازج من الفرن النهاردة", "فينو بـ٢ جنيه للقطعة", "فطير مشلتت بالسمن البلدي", "جاتوه وتورتة للمناسبات", "بقسماط ومنين بالعجوة", "عسل نحل ومكسرات", "٤ دفعات خبز كل يوم", "توصيل داخل مغاغة","بدون حد أدنى للطلب"];

export default function HomePage() {
  const best = PRODUCTS.filter((p) => p.best);
  return (
    <>
      <section className="mx-auto grid w-[min(1180px,100%-32px)] items-center gap-8 py-10 md:grid-cols-2 md:py-14">
        <div>
          <LogoFull className="mb-5 w-48 max-w-full sm:w-64" />
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-cream px-4 py-1.5 font-semibold text-[#6B3A2A]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#4C6B2F]" aria-hidden="true" /> الفرن شغال دلوقتي
          </p>
          <h1 className="font-display mt-4 text-5xl leading-tight text-deep dark:text-sand sm:text-6xl">
            دفء الفرن في <em className="not-italic text-terra">كل رغيف</em>
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            فينو بالسمسم بـ٢ جنيه للقطعة، فطير مشلتت بالسمن البلدي، جاتوه وكنافة بالقشطة وبقسماط ومنين وعسل ومكسرات — بنخبز أربع دفعات كل يوم عشان يوصلك سخن في مغاغة زي ما طلع من الفرن، وبدون حد أدنى للطلب.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/menu" className="inline-flex min-h-12 items-center rounded-full bg-deep px-7 font-bold text-[#FFF3D6]">شوف المنيو واطلب</Link>
            <Link href="/track" className="inline-flex min-h-12 items-center rounded-full border-2 border-brown px-7 font-bold text-deep dark:text-sand">تتبع طلبك</Link>
          </div>
          <dl className="mt-8 flex flex-wrap gap-8">
            <div><dt className="order-2 text-sm text-muted">سنة خبرة في الفرن</dt><dd className="text-2xl font-bold text-deep dark:text-sand">+٣٠</dd></div>
            <div><dt className="text-sm text-muted">دفعات خبز طازج كل يوم</dt><dd className="text-2xl font-bold text-deep dark:text-sand">٤</dd></div>
            <div><dt className="text-sm text-muted">متوسط وقت التوصيل</dt><dd className="text-2xl font-bold text-deep dark:text-sand">٤٥ دقيقة</dd></div>
          </dl>
        </div>
        <div className="relative">
          <Image src={asset("/images/hero.jpg")} alt="خبز مصري طازج يخرج من الفرن" width={1200} height={1200} priority
            sizes="(max-width: 768px) 100vw, 560px" className="aspect-[4/3] w-full rounded-[28px] object-cover shadow-[0_14px_34px_rgba(137,78,64,.16)] md:aspect-square" />
          <div className="absolute bottom-4 start-4 flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-2.5 shadow-lg">
            <span className="h-3 w-3 flex-none rounded-full bg-[#4C6B2F]" aria-hidden="true" />
            <p className="text-sm leading-snug"><b className="text-deep dark:text-sand">طازج من الفرن النهاردة</b><br /><span className="text-muted">آخر دفعة فينو طلعت من شوية</span></p>
          </div>
        </div>
      </section>


      <div className="overflow-hidden bg-deep py-3 text-[#F7E7C3]" aria-hidden="true">
        <div className="strip-track flex w-max gap-11 whitespace-nowrap font-semibold">
          {[...STRIP, ...STRIP].map((s, i) => <span key={i}>✦ {s}</span>)}
        </div>
      </div>

      <section className="mx-auto w-[min(1180px,100%-32px)] py-14" aria-labelledby="best-title">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="best-title" className="font-display text-4xl text-deep dark:text-sand">الأكثر مبيعًا</h2>
            <p className="mt-1 text-muted">الأصناف اللي زباينا بيطلبوها كل يوم ومبيزهقوش منها.</p>
          </div>
          <Link href="/menu" className="min-h-11 font-bold text-terra underline-offset-4 hover:underline">المنيو كله ←</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {best.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <ServicesSection />

      <HomeExtras />

      <section className="mx-auto w-[min(1180px,100%-32px)] pb-14" aria-labelledby="cats-title">
        <div className="mb-6">
          <h2 id="cats-title" className="font-display text-4xl text-deep dark:text-sand">أقسام الفرن</h2>
          <p className="mt-1 text-muted">اختار قسم وهنوديك على طول لأصنافه.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {CATS.map((c) => (
            <Link key={c.id} href={`/menu?cat=${c.id}`} className="group overflow-hidden rounded-[18px] border border-line bg-surface">
              <Image src={asset(c.img)} alt={c.name} width={800} height={600} sizes="(max-width: 1024px) 50vw, 280px"
                className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105" />
              <div className="p-4">
                <h3 className="font-display text-xl">{c.name}</h3>
                <p className="text-sm text-muted">{c.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto w-[min(1180px,100%-32px)] pb-14" aria-labelledby="story-title">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <Image src={asset("/images/story.jpg")} alt="خباز يعجن العجين بالدقيق على طاولة خشبية" width={1200} height={766}
            sizes="(max-width: 768px) 100vw, 560px" className="aspect-[3/2] w-full rounded-[28px] object-cover" />
          <div>
            <h2 id="story-title" className="font-display text-4xl text-deep dark:text-sand">حكاية فرن من سنة ١٩٩٤</h2>
            <p className="mt-4 leading-8 text-muted">
              بدأنا بفرن حجري صغير في مغاغة، ولسه لحد النهاردة بنعجن الفجر ونخبز على الحجر بنفس الطريقة. الدقيق فاخر، الخميرة طبيعية، والسمن بلدي في الفطير والكنافة — مفيش اختصارات.
            </p>
            <p className="mt-3 leading-8 text-muted">
              كل دفعة ليها معادها، وكل رغيف بيطلع بيتاكل سخن. ده وعدنا من أول يوم: اللي يوصلك يكون طازج من فرن النهاردة، مش من امبارح.
            </p>
            <Link href="/menu" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-terra px-7 font-bold text-[#FFF7E8]">دوّق بنفسك</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto w-[min(1180px,100%-32px)] pb-14" aria-labelledby="schedule-title">
        <div className="mb-6">
          <h2 id="schedule-title" className="font-display text-4xl text-deep dark:text-sand">توقيت الخبز اليومي</h2>
          <p className="mt-1 text-muted">أربع دفعات على مدار اليوم، والدفعة الجاية متعلم عليها.</p>
        </div>
        <BakeSchedule />
      </section>

      <section className="mx-auto w-[min(1180px,100%-32px)] pb-4" aria-labelledby="reviews-title">
        <div className="mb-6">
          <h2 id="reviews-title" className="font-display text-4xl text-deep dark:text-sand">آراء عملائنا</h2>
          <p className="mt-1 text-muted">كلام الناس اللي بيطلبوا مننا كل أسبوع.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {REVIEWS.map((r) => (
            <figure key={r.name} className="rounded-[18px] border border-line bg-surface p-5">
              <p aria-label={`تقييم ${r.stars} من ٥`} className="text-lg text-terra">{"★".repeat(r.stars)}<span className="text-line">{"★".repeat(5 - r.stars)}</span></p>
              <blockquote className="mt-2 leading-8">{r.text}</blockquote>
              <figcaption className="mt-4 font-bold">{r.name} <span className="font-normal text-muted">— {r.area}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}
