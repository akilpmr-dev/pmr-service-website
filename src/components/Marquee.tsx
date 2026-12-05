const items = [
  "PAN Card", "Aadhaar Services", "AEPS", "Money Transfer", "Mobile Recharge", "DTH Recharge",
  "BBPS Bill Payments", "Insurance", "GST & ITR Filing", "Travel Booking", "Micro ATM", "Utility Bills",
];

export default function Marquee() {
  const row = [...items, ...items];
  return (
    <div className="relative border-y border-white/5 bg-white/[0.02] py-5">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-ink to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-ink to-transparent" />
      <div className="overflow-hidden">
        <div className="animate-marquee flex w-max gap-12">
          {row.map((t, i) => (
            <span key={i} className="flex items-center gap-3 whitespace-nowrap font-display text-sm font-semibold uppercase tracking-widest text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-blue-400 to-purple-400" />
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
