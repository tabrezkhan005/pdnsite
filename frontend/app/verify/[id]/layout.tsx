import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
  title: "Certificate Verification",
};

export default function VerifyLayout({ children }: { children: React.ReactNode }) {
  return <div className="dark min-h-full bg-background text-foreground">{children}</div>;
}
