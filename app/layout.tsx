import type { Metadata, Viewport } from "next";
import { Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const BOOT = `(function(){var d=document.documentElement;d.classList.add('js');try{if(sessionStorage.getItem('wz-intro'))d.classList.add('wz-seen')}catch(e){}})();`;
const HIDE = `(function(){var d=document.documentElement,t0=Date.now(),min=d.classList.contains('wz-seen')?0:1300,ok=false;function done(){if(ok)return;ok=true;setTimeout(function(){d.classList.add('wz-loaded');try{sessionStorage.setItem('wz-intro','1')}catch(e){}},Math.max(0,min-(Date.now()-t0)))}if(document.readyState==='complete')done();else window.addEventListener('load',done);setTimeout(done,4000)})();`;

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
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        <div className="preloader" aria-hidden>
          <div className="preloader-inner">
            <span className="brand-mark preloader-mark">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M2 14c2.5 0 2.5-4 5-4s2.5 4 5 4 2.5-4 5-4 2.5 4 5 4" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </span>
            <span className="preloader-word">
              <span className="silver">WaveZ</span>
            </span>
            <span className="preloader-bar">
              <span />
            </span>
          </div>
        </div>
        <script dangerouslySetInnerHTML={{ __html: HIDE }} />
        <div className="backdrop">
          <div className="grain" />
        </div>
        {children}
      </body>
    </html>
  );
}
