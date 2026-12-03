export default function PortalLayout({ children }: { children: React.ReactNode }) {
  // Admin uses its own classical light shell; other portals opt into dark themselves.
  return <div className="min-h-full bg-background text-foreground">{children}</div>;
}
