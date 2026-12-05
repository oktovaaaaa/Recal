import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HitungResep — Kalkulator HPP Resep",
  description:
    "Hitung modal bahan baku (HPP) resep kue dan makanan langsung dari smartphone, tersimpan otomatis di browser, dan export PDF ke WhatsApp.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#d97706",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full bg-[#fbf9f6] text-stone-900 font-sans selection:bg-amber-200 selection:text-stone-900">
        {children}
      </body>
    </html>
  );
}
