import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "EasyClasses — Redação ENEM",
  description:
    "Workspace interativo para redação do ENEM: mapa mental, palavras-chave, conceitos, argumentos, repertórios e propostas de intervenção.",
};

const THEME_BOOT_SCRIPT = `(function(){try{if(localStorage.getItem("easyclasses:theme")==="light"){var r=document.documentElement;r.classList.remove("dark");r.classList.add("light");r.style.colorScheme="light"}}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${geistMono.variable} h-full dark antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-full bg-[var(--surface-canvas)] text-[var(--ink-primary)] flex flex-col selection:bg-indigo-500/30 selection:text-[var(--ink-primary)]">
        {children}
      </body>
    </html>
  );
}
