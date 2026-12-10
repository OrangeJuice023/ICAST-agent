import type { Metadata } from "next";
import { Space_Grotesk, Fraunces } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";

const grotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const BASE = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(BASE),
  title: {
    default: "CAST — Managed Virtual Assistants for US & Canadian Leaders",
    template: "%s | CAST",
  },
  description:
    "Collab Asia Solutions & Technologies (CAST) matches business owners, directors, and executives in the US and Canada with a dedicated managed virtual assistant from the Philippines.",
  keywords: [
    "virtual assistant Philippines",
    "managed VA",
    "executive assistant",
    "creative assistant",
    "project manager",
    "CAST",
  ],
  openGraph: {
    title: "CAST — Delegation Without the Extra Work",
    description:
      "Managed virtual assistants based in the Philippines, for leaders in the US and Canada. We train them, manage them, and stand behind the work.",
    url: BASE,
    siteName: "CAST",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CAST — Managed Virtual Assistants",
    description:
      "Delegation without the extra work. Dedicated assistants, managed by CAST.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${grotesk.variable} ${fraunces.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Navbar />
        <div id="main">{children}</div>
        <Footer />
        <ChatWidget />
      </body>
    </html>
  );
}
