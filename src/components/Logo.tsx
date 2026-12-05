/** Temporary text-based logo. Swap for the real logo image later. */
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <a href="#top" className={`group flex items-center gap-2.5 ${className}`} aria-label="PMR SERVICE home">
      <span className="bg-brand-gradient relative grid h-10 w-10 place-items-center rounded-xl font-display text-sm font-extrabold tracking-tight text-white shadow-lg shadow-indigo-600/30 transition-transform duration-300 group-hover:rotate-6">
        PMR
        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-ink bg-emerald-400" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-bold tracking-tight text-white">
          PMR <span className="text-gradient">SERVICE</span>
        </span>
        <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.22em] text-slate-400">
          Digital · Fintech
        </span>
      </span>
    </a>
  );
}
