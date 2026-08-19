import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";

const appSans = Inter({
  variable: "--font-app-sans",
  subsets: ["latin"],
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
  icons: {
    icon: [{ url: "/brand/rota-real-icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/brand/rota-real-icon.svg", type: "image/svg+xml" }],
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
        url: "/brand/rota-real-icon.svg",
        width: 128,
        height: 128,
        alt: "Rota Real",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#00875A",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${appSans.variable} ${appMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-brand-fog text-brand-ink">
        {children}
      </body>
    </html>
  );
}
