import type { Metadata } from "next";
import { Hanken_Grotesk, Outfit, Source_Code_Pro } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-outfit",
  display: "swap",
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-hanken-grotesk",
  display: "swap",
});

const sourceCodePro = Source_Code_Pro({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-source-code-pro",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  title: {
    default: "Daihatsu Armada Purwokerto",
    template: "%s | Daihatsu Armada Purwokerto",
  },
  description:
    "Kanal informasi dan katalog personal sales Daihatsu wilayah Purwokerto dan Banyumas. Lihat pilihan kendaraan, promo aktif, galeri, testimoni, dan konsultasi via WhatsApp.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    title: "Daihatsu Armada Purwokerto",
    description:
      "Katalog kendaraan, promo berlaku, galeri, dan konsultasi langsung via WhatsApp bersama personal sales Daihatsu area Purwokerto dan Banyumas.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${outfit.variable} ${hankenGrotesk.variable} ${sourceCodePro.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{document.documentElement.dataset.theme=localStorage.getItem('site-theme')==='dark'?'dark':'light'}catch(e){};try{if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('motion-ready')}}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-light-surface text-light-on-surface font-body">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
