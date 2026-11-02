import type { Metadata } from "next";
import { Manrope, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
const plusJakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-plus-jakarta" });

const description = "Upload your CV so McGill Ventures can share it with VC firms and startups that are hiring.";

export const metadata: Metadata = {
  title: "McGill Ventures CV Catalogue",
  description,
  openGraph: { title: "McGill Ventures CV Catalogue", description, siteName: "McGill Ventures", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} ${plusJakarta.variable}`}>
      <body className="bg-white font-body text-slate-900 antialiased">{children}</body>
    </html>
  );
}
