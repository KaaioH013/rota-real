import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

const appSans = Plus_Jakarta_Sans({
  variable: "--font-app-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const appMono = Geist_Mono({
  variable: "--font-app-mono",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://rotareal.csaanalytics.com.br";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "Rota Real",
  title: {
    default: "Rota Real",
    template: "%s · Rota Real",
  },
  description:
    "Gestão financeira para motoristas de aplicativo: jornadas, faturamento, km, despesas e lucro real.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Rota Real",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/brand/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: "Rota Real",
    title: "Rota Real",
    description:
      "Controle jornada, faturamento, quilômetros e despesas. Veja quanto realmente sobra.",
    images: [
      {
        url: "/brand/rota-real-icon.png",
        width: 1254,
        height: 1254,
        alt: "Rota Real",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#00875A",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${appSans.variable} ${appMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col overflow-x-hidden bg-brand-fog text-brand-ink">
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
