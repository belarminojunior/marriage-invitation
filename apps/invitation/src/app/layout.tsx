import type { Metadata, Viewport } from "next";
import { Anton, Bodoni_Moda, Cormorant_Garamond, Jost, Montserrat, Pinyon_Script, Playfair_Display } from "next/font/google";
import { coupleNamesOf } from "@wedding/core/event";
import { getStore } from "@wedding/core/data/store";
import "@wedding/core/styles/base.css";

const script = Pinyon_Script({ weight: "400", subsets: ["latin"], variable: "--font-script" });
const sans = Montserrat({ weight: ["400", "500", "600", "700"], subsets: ["latin"], variable: "--font-sans" });
const serif = Bodoni_Moda({ style: ["normal", "italic"], subsets: ["latin"], variable: "--font-serif" });
// Template fonts: Editorial (Playfair Display), Minimalista (Jost), Moderno (Anton).
const playfair = Playfair_Display({ style: ["normal", "italic"], subsets: ["latin"], variable: "--font-playfair" });
const jost = Jost({ weight: ["300", "400", "500"], subsets: ["latin"], variable: "--font-jost" });
const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const verse = Cormorant_Garamond({
  weight: ["400", "500"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-verse",
});

export async function generateMetadata(): Promise<Metadata> {
  const couple = coupleNamesOf(await getStore().getEvent());
  return {
    title: `${couple} · Convite de casamento`,
    description: `Convite digital para o casamento de ${couple}.`,
  };
}

export const viewport: Viewport = {
  themeColor: "#1B1A18",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt" className={`${script.variable} ${sans.variable} ${serif.variable} ${verse.variable} ${playfair.variable} ${jost.variable} ${anton.variable}`}>
      <body>{children}</body>
    </html>
  );
}
