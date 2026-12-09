import type { Metadata } from "next";
import "./globals.css";

const SITE_URL = "https://web-homecareku.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Homecareku – Layanan Medis & Home Care Profesional Kudus",
  description:
    "Layanan Home Care & Medis profesional oleh perawat bersertifikat STR & SIPP resmi. Perawatan luka modern, pasang infus di rumah, khitan modern, terapi bekam, dan cek lab mini.",
  keywords: [
    "Homecareku",
    "home care kudus",
    "homecare kudus",
    "perawatan luka kudus",
    "perawat home care terdekat",
    "khitan modern kudus",
    "pasang infus di rumah",
    "terapi bekam kudus",
    "klinik kesehatan kudus",
    "layanan medis ke rumah",
  ],
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: SITE_URL,
    siteName: "Homecareku",
    title: "Homecareku – Layanan Medis & Home Care Profesional",
    description:
      "Perawat bersertifikat siap melayani home care langsung ke rumah Anda maupun tindakan di klinik — steril, aman, nyaman, dan penuh empati.",
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "Logo Homecareku Layanan Medis & Home Care",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Homecareku – Layanan Medis & Home Care Profesional",
    description:
      "Layanan Home Care & Medis profesional oleh perawat bersertifikat. Perawatan luka, infus, bekam, lab mini, dan khitan modern.",
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MedicalClinic",
    name: "Homecareku – Layanan Medis & Home Care",
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    description:
      "Layanan Home Care & Medis profesional oleh perawat bersertifikat STR & SIPP resmi. Melayani perawatan luka modern, pasang infus, khitan modern, terapi bekam, dan cek lab mini.",
    areaServed: {
      "@type": "City",
      name: "Kudus, Jawa Tengah",
    },
    availableService: [
      { "@type": "MedicalProcedure", name: "Perawatan Luka Modern" },
      { "@type": "MedicalProcedure", name: "Home Care & Pemasangan Infus" },
      { "@type": "MedicalProcedure", name: "Khitan Modern" },
      { "@type": "MedicalProcedure", name: "Terapi Bekam & Cek Lab Mini" },
    ],
  };

  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Playfair+Display:wght@700;800&display=swap" rel="stylesheet" />
        <link rel="icon" href="/logo.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
