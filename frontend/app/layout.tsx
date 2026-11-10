import type { Metadata } from "next";
import { Cormorant_Garamond, Source_Sans_3 } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getCatalog } from "@/lib/api";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-display",
});

const sans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: {
    default: "AstroSlayer — Astrology consultations",
    template: "%s · AstroSlayer",
  },
  description:
    "Personal astrology consultations with clear guidance. Book a birth chart, career, or compatibility reading.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { settings } = await getCatalog();

  return (
    <html lang="en">
      <body className={`${display.variable} ${sans.variable} antialiased`}>
        <Navbar />
        <main>{children}</main>
        <Footer settings={settings} />
      </body>
    </html>
  );
}
