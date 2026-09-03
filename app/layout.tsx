import type { Metadata } from "next";
import { Inter, Playfair_Display, Dancing_Script } from "next/font/google";
import { Nav } from "@/components/nav";
import { getT } from "@/lib/i18n/lang";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700"],
});

const dancingScript = Dancing_Script({
  variable: "--font-script",
  subsets: ["latin", "latin-ext"],
  weight: ["700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getT();
  return {
    title: "Horgoltkák",
    description:
      lang === "en"
        ? "Maker's inventory – yarn and project tracker"
        : "Készítői Leltár – fonal és projekt nyilvántartás",
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { lang, t } = await getT();

  return (
    <html lang={lang} className={`${inter.variable} ${playfair.variable} ${dancingScript.variable}`}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Nav lang={lang} t={t} />
        <div className="mx-auto max-w-[1600px] px-4 py-6 md:px-8">
          {children}
        </div>
      </body>
    </html>
  );
}
