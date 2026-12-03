import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { TeacherShell } from "@/components/teacher/TeacherShell";
import "./teacher.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-teacher-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-teacher-display",
  display: "swap",
});

export default function TeacherPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${dmSans.variable} ${cormorant.variable} min-h-full antialiased`}
      style={{
        fontFamily:
          "var(--font-teacher-sans), 'DM Sans', ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <TeacherShell>{children}</TeacherShell>
    </div>
  );
}
