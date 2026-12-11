import type { Metadata } from "next";
import { Aref_Ruqaa, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import PwaRegister from "@/components/PwaRegister";
import { CartProvider } from "@/lib/cart";

const ruqaa = Aref_Ruqaa({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-ruqaa", display: "swap" });
const plex = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-plex", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://al-mazaq-al-malaki.vercel.app"),
  title: { default: "المذاق الملكي | مخبوزات مصرية طازجة من الفرن", template: "%s | المذاق الملكي" },
  description: "المذاق الملكي — فينو وشامي ومعجنات وبقسماط ومنين وجاتوه وتورتة وحلويات مصرية، وعسل ومكسرات. تُخبز طازجة كل يوم في مغاغة، اطلب أونلاين واستلم من الفرن أو يوصلك لحد الباب داخل مغاغة وبدون حد أدنى للطلب.",
  openGraph: {
    title: "المذاق الملكي | مخبوزات مصرية طازجة",
    description: "دفء الفرن في كل رغيف: فينو بالسمسم بـ٢ جنيه للقطعة، فطير مشلتت، جاتوه، كنافة وبسبوسة — طازج من الفرن النهاردة.",
    type: "website",
    locale: "ar_EG",
    images: [{ url: "/logo.svg", width: 340, height: 96, alt: "شعار المذاق الملكي" }, { url: "/images/hero.jpg", width: 1200, height: 1200, alt: "مخبوزات مصرية طازجة من المذاق الملكي" }],
  },
  twitter: { card: "summary_large_image", images: ["/images/hero.jpg"] },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Bakery",
  name: "المذاق الملكي",
  description: "مخبوزات مصرية طازجة: فينو وشامي ومعجنات وبقسماط ومنين وجاتوه وحلويات تُخبز يوميًا، وعسل ومكسرات.",
  servesCuisine: "Egyptian",
  priceRange: "EGP",
  openingHours: "Mo-Su 06:00-23:00",
  telephone: "+201119346488",
  address: { "@type": "PostalAddress", addressLocality: "مغاغة", addressRegion: "المنيا", addressCountry: "EG" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  return (
    <html lang="ar" dir="rtl" className={`${ruqaa.variable} ${plex.variable}`}>
      <head>
        <link rel="manifest" href={`${BASE}/manifest.webmanifest`} />
        <link rel="apple-touch-icon" href={`${BASE}/icons/apple-touch-icon.png`} />
        <meta name="theme-color" content="#894E40" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="المذاق الملكي" />
      </head>
      <body className="font-sans antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <CartProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <PwaRegister />
      <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
