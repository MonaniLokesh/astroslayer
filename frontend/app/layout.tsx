import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { Providers } from "@/components/motion/providers";
import { getPublicSettings } from "@/lib/catalog";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

const sans = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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

export const viewport: Viewport = {
  themeColor: "#0a0f16",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getPublicSettings();

  return (
    <html lang="en" className="dark">
      <body className={`${display.variable} ${sans.variable} antialiased`}>
        <Providers>
          <Navbar />
          <main>{children}</main>
          <Footer settings={settings} />
        </Providers>
      </body>
    </html>
  );
}
