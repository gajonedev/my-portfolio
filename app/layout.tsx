import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { contactInfo, localCities, siteConfig, socialLinks } from "@/data";
import { introGate } from "@/lib/intro";
import { serializeJsonLd } from "@/lib/seo";
import { themeScript } from "@/lib/theme";
import AcquisitionTracker from "./components/AcquisitionTracker";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Intro from "./components/Intro";
import Reveals from "./components/Reveals";
import FloatingWhatsApp from "./components/ui/FloatingWhatsApp";
import "./globals.css";

// Both typefaces are under the SIL Open Font License, self-hosted and subset
// to Latin: Marcellus (Astigmatic) for titles, Figtree (Erik Kennedy) to read.
const marcellus = localFont({
  src: "./fonts/marcellus/Marcellus-Regular.woff2",
  weight: "400",
  variable: "--font-marcellus",
  display: "swap",
  fallback: ["Georgia", "serif"],
});
const figtree = localFont({
  src: "./fonts/figtree/Figtree-Variable.woff2",
  weight: "300 900",
  variable: "--font-figtree",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

const baseUrl = siteConfig.url;

// The theme-color tag is created by themeScript (lib/theme.ts), which keeps it
// in step with the chosen theme.
export const viewport: Viewport = {
  colorScheme: "light dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Développeur Web & Mobile à Cotonou, Bénin | Néhémie Gandonou",
    template: "%s | Néhémie Gandonou",
  },
  description:
    "Développeur de logiciels indépendant à Cotonou, je conçois et je développe vos logiciels de bout en bout : plateformes web, outils de gestion et applications mobiles, au Bénin et à distance.",
  applicationName: "Néhémie Gandonou",
  manifest: "/manifest.json",
  authors: [{ name: "Néhémie Gandonou", url: baseUrl }],
  creator: "Néhémie Gandonou",
  keywords: [
    "développeur web Cotonou",
    "développeur mobile Bénin",
    "développeur fullstack Bénin",
    "application web Bénin",
    "application mobile Bénin",
    "développeur Flutter Bénin",
    "développeur React Bénin",
    "développeur Next.js Afrique",
    "création site web Bénin",
    "e-commerce Cotonou",
    "SaaS Afrique de l’Ouest",
    "freelance Cotonou",
    "développeur Porto-Novo",
    "développeur Parakou",
    "développeur Lokossa",
  ],
  alternates: {
    canonical: baseUrl,
  },
  openGraph: {
    title: "Développeur Web & Mobile à Cotonou, Bénin | Néhémie Gandonou",
    description:
      "Développeur de logiciels à Cotonou. Plateformes web, outils de gestion et applications mobiles, conçus et développés de bout en bout.",
    type: "website",
    url: baseUrl,
    siteName: "Néhémie Gandonou",
    locale: "fr_BJ",
  },
  twitter: {
    card: "summary_large_image",
    title: "Développeur Web & Mobile à Cotonou, Bénin | Néhémie Gandonou",
    description:
      "Développeur de logiciels à Cotonou. Plateformes web, outils de gestion et applications mobiles, conçus et développés de bout en bout.",
    creator: "@gajonedev",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  other: {
    "geo.region": "BJ-LI",
    "geo.placename": "Cotonou",
    "geo.position": "6.3654;2.4183",
    ICBM: "6.3654, 2.4183",
  },
};

// Schema.org JSON-LD pour SEO local
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${baseUrl}/#person`,
      name: "Néhémie Gandonou",
      url: baseUrl,
      image: `${baseUrl}/portrait.png`,
      sameAs: socialLinks.map((social) => social.href),
      jobTitle: "Développeur de logiciels, web et mobile",
      worksFor: {
        "@type": "Organization",
        name: "Freelance",
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Cotonou",
        addressRegion: "Littoral",
        addressCountry: "BJ",
      },
      knowsAbout: [
        "Développement de logiciels",
        "Développement Web",
        "React",
        "Next.js",
        "TypeScript",
        "Node.js",
        "Applications Mobiles",
        "E-commerce",
        "SaaS",
      ],
    },
    {
      "@type": "LocalBusiness",
      "@id": `${baseUrl}/#business`,
      name: "Néhémie Gandonou - Développeur Web",
      image: `${baseUrl}/portrait.png`,
      url: baseUrl,
      telephone: contactInfo.phoneRaw,
      email: contactInfo.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Cotonou",
        addressLocality: "Cotonou",
        addressRegion: "Littoral",
        postalCode: "",
        addressCountry: "BJ",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 6.3654,
        longitude: 2.4183,
      },
      areaServed: [
        ...localCities.map((city) => ({
          "@type": "City",
          name: city.name,
        })),
        { "@type": "Country", name: "Bénin" },
        { "@type": "Country", name: "Togo" },
        { "@type": "Country", name: "Niger" },
      ],
      priceRange: "$$",
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "18:00",
      },
      sameAs: socialLinks.map((social) => social.href),
    },
    {
      "@type": "WebSite",
      "@id": `${baseUrl}/#website`,
      url: baseUrl,
      name: "Néhémie Gandonou",
      description: siteConfig.description,
      publisher: { "@id": `${baseUrl}/#person` },
      inLanguage: "fr-BJ",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // data-theme and data-intro are set by inline scripts before React takes over
    <html
      lang="fr"
      className={`${marcellus.variable} ${figtree.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: `${themeScript};${introGate}` }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
      </head>
      <body>
        <Intro />
        <a href="#main-content" className="skip-link">
          Aller au contenu
        </a>
        <AcquisitionTracker />
        <Header />
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <FloatingWhatsApp />
        <Reveals />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
