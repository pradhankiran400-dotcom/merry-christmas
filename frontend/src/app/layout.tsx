import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import { PreferencesProvider } from "@/lib/preferences";
import { Navbar } from "@/components/layout/Navbar";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "MadeForYou — Handcrafted Virtual 3D Gifts",
  description:
    "Craft interactive 3D cookies, bouquets, coffee, cakes, and cozy keepsakes, wrap them in bespoke 3D gift boxes, and send them via private links.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable}`}>
      <body className="font-sans bg-ivory text-forest min-h-screen paper-grain">
        <PreferencesProvider>
          <Navbar />
          <main>{children}</main>
        </PreferencesProvider>
      </body>
    </html>
  );
}
