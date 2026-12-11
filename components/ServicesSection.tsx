import Image from "next/image";
import Link from "next/link";
import { asset } from "@/lib/asset";

const SERVICES = [
  {
    href: "/fino-daily", icon: "🥖", title: "اشتراك الفينو اليومي (اختياري)",
    desc: "لو حابب، فينو سخن يوصلك كل يوم في معادك. والشراء مرة واحدة متاح عادي من المنيو، من غير اشتراك.",
    img: "/images/fino.jpg", alt: "فينو بالسمسم طازج",
  },
  {
    href: "/cake-designer", icon: "🎂", title: "صمّم تورتتك",
    desc: "اختار الحجم والنكهة والحشو والكتابة، وشوف السعر قبل ما تطلب.",
    img: "/images/torte.jpg", alt: "تورتة احتفالية بالكريمة والفواكه",
  },
  {
    href: "/gift-box", icon: "🎁", title: "علبة الهدية الملكية",
    desc: "علب جاهزة بميزانيتك أو ابنِ علبتك من البقسماط والمنين والعسل والمكسرات.",
    img: "/images/honey-nuts.jpg", alt: "عسل بالمكسرات",
  },
  {
    href: "/occasions", icon: "🎉", title: "حجز المناسبات",
    desc: "باقات أعياد ميلاد وسبوع وأفراح، وحجز تورتة بتاريخ مناسبتك.",
    img: "/images/gateaux-fruit.jpg", alt: "جاتوه فواكه بالكريمة",
  },
];

export default function ServicesSection() {
  return (
    <section id="services" className="mx-auto w-[min(1180px,100%-32px)] scroll-mt-28 pb-14" aria-labelledby="services-title">
      <div className="mb-6">
        <h2 id="services-title" className="font-display text-4xl text-deep dark:text-sand">خدمات ملكية 👑</h2>
        <p className="mt-1 text-muted">أكتر من منيو: اشتراك فينو يومي اختياري، تورتة على ذوقك، علب هدايا، وحجز مناسبات.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {SERVICES.map((s) => (
          <Link key={s.href} href={s.href}
            className="group overflow-hidden rounded-[18px] border border-terra/50 bg-surface shadow-[0_6px_18px_rgba(137,78,64,.08)] transition hover:-translate-y-0.5">
            <Image src={asset(s.img)} alt={s.alt} width={800} height={600}
              sizes="(max-width: 1024px) 50vw, 280px"
              className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105" />
            <div className="p-4">
              <h3 className="font-display text-lg leading-snug sm:text-xl">{s.icon} {s.title}</h3>
              <p className="mt-1 text-sm leading-6 text-muted">{s.desc}</p>
              <p className="mt-2 font-bold text-terra">جرّبها دلوقتي ←</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
