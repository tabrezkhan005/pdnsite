import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import GuardianShell from "@/components/GuardianShell";
import "./guardian.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-guardian-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-guardian-display",
  display: "swap",
});

export default function GuardianPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${dmSans.variable} ${cormorant.variable} min-h-full antialiased`}
      style={{
        fontFamily:
          "var(--font-guardian-sans), 'DM Sans', ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <GuardianShell>{children}</GuardianShell>
    </div>
  );
}
