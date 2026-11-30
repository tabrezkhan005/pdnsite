import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Noto_Sans_Telugu,
  Noto_Serif_Telugu,
  Source_Sans_3,
} from "next/font/google";
import { Toaster } from "sonner";
import QueryProvider from "@/components/QueryProvider";
import { AuthProvider } from "@/components/AuthProvider";
import { SITE_NAME } from "@/lib/site";
import "./globals.css";

const sourceSans = Source_Sans_3({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const notoSerifTe = Noto_Serif_Telugu({
  variable: "--font-te-serif",
  subsets: ["telugu"],
  weight: ["500", "600"],
  display: "swap",
});

const notoSansTe = Noto_Sans_Telugu({
  variable: "--font-te-sans",
  subsets: ["telugu"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${SITE_NAME} | Kuchipudi Classical Dance School`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Learn Kuchipudi at Perin Devi Natyalayam — a classical dance school offering courses for all ages across our branches.",
  keywords: ["Kuchipudi", "Dance School", "Classical Dance", "Perin Devi Natyalayam"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sourceSans.variable} ${cormorant.variable} ${notoSerifTe.variable} ${notoSansTe.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <QueryProvider>
          <AuthProvider>
            {children}
            <Toaster richColors position="top-right" closeButton />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
