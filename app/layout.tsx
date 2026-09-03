import type { Metadata } from "next";
import { Inter, Playfair_Display, Dancing_Script } from "next/font/google";
import { Nav } from "@/components/nav";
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

export const metadata: Metadata = {
  title: "Horgoltkák",
  description: "Készítői Leltár – fonal és projekt nyilvántartás",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="hu" className={`${inter.variable} ${playfair.variable} ${dancingScript.variable}`}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Nav />
        <div className="mx-auto max-w-[1600px] px-4 py-6 md:px-8">
          {children}
        </div>
      </body>
    </html>
  );
}
