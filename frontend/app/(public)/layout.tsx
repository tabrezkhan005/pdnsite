import { Noto_Serif_Telugu } from "next/font/google";
import { JsonLd } from "@/components/public/JsonLd";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";
import { WhatsAppFab } from "@/components/public/WhatsAppFab";
import { organizationJsonLd } from "@/lib/jsonld";

const notoSerifTe = Noto_Serif_Telugu({
  variable: "--font-te-serif",
  subsets: ["telugu"],
  weight: ["600"],
  display: "swap",
  preload: false,
});

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${notoSerifTe.variable} flex min-h-full flex-col bg-pdn-ivory text-pdn-ink`}
    >
      <JsonLd data={organizationJsonLd()} />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <SiteHeader />
      <div id="main-content" className="flex-1">
        {children}
      </div>
      <SiteFooter />
      <WhatsAppFab />
    </div>
  );
}
