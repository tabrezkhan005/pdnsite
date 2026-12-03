import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { AdminShell } from "@/components/admin/AdminShell";
import "./admin.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-admin-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-admin-display",
  display: "swap",
});

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${dmSans.variable} ${cormorant.variable} min-h-full antialiased`}
      style={{
        fontFamily:
          "var(--font-admin-sans), 'DM Sans', ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <AdminShell>{children}</AdminShell>
    </div>
  );
}
