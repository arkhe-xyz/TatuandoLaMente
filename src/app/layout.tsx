import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

const panchang = localFont({
  src: "./fonts/Panchang-Bold.woff2",
  weight: "700",
  style: "normal",
  variable: "--font-heading",
  display: "swap",
});

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

function resolveMetadataBase(): URL {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL ?? "")
    .trim()
    .replace(/^["']|["']$/g, "");
  if (!raw) return new URL("https://tatuandolamente.ink");
  try {
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    return new URL(normalized);
  } catch {
    return new URL("https://tatuandolamente.ink");
  }
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: "Tatuando La Mente by Javier Carrillo",
  description:
    "Accede a mi arsenal privado.",
  icons: {
    icon: "/assets/logos/luna-emblema.png",
    shortcut: "/assets/logos/luna-emblema.png",
    apple: "/assets/logos/luna-emblema.png",
  },
  openGraph: {
    title: "Tatuando La Mente by Javier Carrillo",
    description:
      "Accede a mi arsenal privado.",
    url: "/",
    siteName: "Tatuando La Mente",
    locale: "es_MX",
    type: "website",
    images: [
      {
        url: "/assets/logos/luna-emblema.png",
        width: 1024,
        height: 723,
        alt: "Emblema lunar de Tatuando La Mente",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tatuando La Mente by Javier Carrillo",
    description:
      "Accede a mi arsenal privado.",
    images: ["/assets/logos/luna-emblema.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${panchang.variable} ${figtree.variable}`}
    >
      <body>
        <a href="#contenido-principal" className="skip-link visually-hidden">
          Ir al contenido principal
        </a>
        {children}
      </body>
    </html>
  );
}
