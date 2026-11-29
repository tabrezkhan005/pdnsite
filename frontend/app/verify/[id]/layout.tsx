import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
  title: "Certificate Verification | Perin Devi Natyalayam",
};

export default function VerifyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
