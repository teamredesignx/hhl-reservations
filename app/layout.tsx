import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Reserve Your Stay · Hotel Hera Lodge, Tilganga Kathmandu",
  description:
    "Reserve a room at Hotel Hera Lodge, Tilganga, Kathmandu near Tribhuvan International Airport. A PDF confirmation is emailed to you automatically.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Hera Lodge", statusBarStyle: "black-translucent" },
  other: { "mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  themeColor: "#004e7a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* A returning Nepali or Hindi guest never sees a flash of English: the page stays hidden until its words are switched (lib/reservation.ts removes this class; CSS reveals it after 3s regardless). */}
        <script dangerouslySetInnerHTML={{ __html: "try{var l=localStorage.getItem('hhl-lang');if(l==='ne'||l==='hi'){var d=document.documentElement;d.lang=l;d.className+=' i18n-wait'}}catch(e){}" }} />
        <link rel="preload" href="/fonts/montserrat-var.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
