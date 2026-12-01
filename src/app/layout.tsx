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
  title: "Aula prof isa — Redação ENEM",
  description:
    "Workspace interativo para redação do ENEM: mapa mental, palavras-chave, conceitos, argumentos, repertórios e propostas de intervenção.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${plusJakarta.variable} ${geistMono.variable} h-full dark antialiased`}
    >
      <body className="min-h-full bg-[#0C0E12] text-zinc-100 flex flex-col selection:bg-indigo-500/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
