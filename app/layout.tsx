import type { Metadata, Viewport } from "next";
import { Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const sans = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-mono", display: "swap" });

const appUrl = (process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: { default: "WaveZ — strony, sklepy i aplikacje webowe", template: "%s | WaveZ" },
  description: "WaveZ projektuje i buduje strony internetowe, sklepy i aplikacje webowe. Postęp projektu śledzisz na żywo w panelu klienta.",
  openGraph: {
    title: "WaveZ — strony, które robią falę",
    description: "Strony, sklepy i aplikacje webowe z panelem klienta, w którym widzisz postęp projektu na żywo.",
    siteName: "WaveZ",
    locale: "pl_PL",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#08080a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <div className="backdrop">
          <div className="grain" />
        </div>
        {children}
      </body>
    </html>
  );
}
