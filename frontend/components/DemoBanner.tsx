export default function DemoBanner() {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") {
    return null;
  }

  return (
    <div
      role="status"
      className="w-full bg-[#7a5c12] text-[#fff8e7] text-center text-sm sm:text-base font-medium px-3 py-2 tracking-wide"
    >
      DEMO ENVIRONMENT: no real payments or messages are sent
    </div>
  );
}
