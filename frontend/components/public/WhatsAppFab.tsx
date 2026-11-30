import { whatsappHref } from "@/lib/site";

export function WhatsAppFab() {
  const href = whatsappHref();
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 right-4 z-40 flex min-h-14 min-w-14 items-center justify-center rounded-sm bg-[#25D366] text-white shadow-lg hover:bg-[#1ebe57] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pdn-focus sm:bottom-6 sm:right-6"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Chat with us on WhatsApp"
    >
      <svg width="28" height="28" viewBox="0 0 32 32" fill="currentColor" aria-hidden>
        <path d="M16.01 3C9.39 3 4 8.39 4 15.01c0 2.12.56 4.18 1.62 6L4 29l8.2-1.57a12 12 0 0 0 3.8.62C22.63 28.05 28 22.66 28 16.04 28 9.42 22.63 3 16.01 3zm0 22.04c-1.2 0-2.37-.2-3.48-.6l-.25-.1-4.86.93.97-4.74-.16-.28a9.9 9.9 0 0 1-1.4-5.24c0-5.47 4.45-9.92 9.93-9.92s9.92 4.45 9.92 9.92-4.45 9.93-9.92 9.93zm5.44-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.49s1.07 2.89 1.22 3.09c.15.2 2.11 3.22 5.11 4.51.71.31 1.27.49 1.7.63.72.23 1.37.2 1.89.12.58-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z" />
      </svg>
    </a>
  );
}
