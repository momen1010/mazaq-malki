import type { Metadata } from "next";
import { Aref_Ruqaa, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { CartProvider } from "@/lib/cart";
import { CatalogProvider } from "@/lib/catalog";
import ChromeGate from "@/components/ChromeGate";
import { BASE_PATH } from "@/lib/asset";

const ruqaa = Aref_Ruqaa({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-ruqaa", display: "swap" });
const plex = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-plex", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://al-mazaq-al-malaki.vercel.app"),
  title: { default: "المذاق الملكي | مخبوزات مصرية طازجة من الفرن", template: "%s | المذاق الملكي" },
  description: "المذاق الملكي — فينو ومعجنات وبقسماط ومنين وجاتوه وتورتة وحلويات مصرية، وعسل ومكسرات. تُخبز طازجة كل يوم في مغاغة، اطلب أونلاين واستلم من الفرن أو يوصلك لحد الباب داخل مغاغة وبدون حد أدنى للطلب.",
  openGraph: {
    title: "المذاق الملكي | مخبوزات مصرية طازجة",
    description: "دفء الفرن في كل رغيف: فينو بالسمسم بـ٢ جنيه للقطعة، فطير مشلتت، جاتوه، كنافة وبسبوسة — طازج من الفرن النهاردة.",
    type: "website",
    locale: "ar_EG",
    images: [{ url: "/images/logo-royal-v2.jpg", width: 512, height: 444, alt: "شعار المذاق الملكي THE ROYAL TASTE" }, { url: "/images/hero.jpg", width: 1200, height: 1200, alt: "مخبوزات مصرية طازجة من المذاق الملكي" }],
  },
  twitter: { card: "summary_large_image", images: ["/images/logo-royal-v2.jpg"] },
  icons: {
    icon: [
      { url: `${BASE_PATH}/favicon-16-shield.png`, sizes: "16x16", type: "image/png" },
      { url: `${BASE_PATH}/favicon-32-shield.png`, sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: `${BASE_PATH}/apple-touch-icon.png`, sizes: "180x180", type: "image/png" }],
  },
  manifest: `${BASE_PATH}/manifest.webmanifest`,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Bakery",
  name: "المذاق الملكي",
  logo: "https://al-mazaq-al-malaki.vercel.app/images/logo-royal-v2.jpg",
  image: "https://al-mazaq-al-malaki.vercel.app/images/logo-royal-v2.jpg",
  description: "مخبوزات مصرية طازجة: فينو ومعجنات وبقسماط ومنين وجاتوه وحلويات تُخبز يوميًا، وعسل ومكسرات.",
  servesCuisine: "Egyptian",
  priceRange: "EGP",
  openingHours: "Mo-Su 06:00-23:00",
  telephone: "+201119346488",
  address: { "@type": "PostalAddress", addressLocality: "مغاغة", addressRegion: "المنيا", addressCountry: "EG" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${ruqaa.variable} ${plex.variable}`}>
      <body className="font-sans antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <CatalogProvider>
        <CartProvider>
          <ChromeGate><Header /></ChromeGate>
          <main>{children}</main>
          <ChromeGate><Footer /><CartDrawer /></ChromeGate>
        </CartProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
