import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { StudentShell } from "@/components/student/StudentShell";
import "./student.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-student-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-student-display",
  display: "swap",
});

export default function StudentPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${dmSans.variable} ${cormorant.variable} min-h-full antialiased`}
      style={{
        fontFamily:
          "var(--font-student-sans), 'DM Sans', ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <StudentShell>{children}</StudentShell>
    </div>
  );
}
