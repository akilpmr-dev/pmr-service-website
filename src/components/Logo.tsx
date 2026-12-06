import Image from "next/image";
import pmrServicesIcon from "@/assets/pmr-services-icon.png";

/** Official PMR SERVICES icon with the PMR SERVICE wordmark. */
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <a href="#top" className={`group flex items-center gap-2.5 ${className}`} aria-label="PMR SERVICE home">
      <Image
        src={pmrServicesIcon}
        alt="PMR SERVICES logo"
        sizes="(min-width: 640px) 48px, 44px"
        className="h-11 w-11 shrink-0 object-contain drop-shadow-lg transition-transform duration-300 group-hover:rotate-6 sm:h-12 sm:w-12"
      />
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-bold tracking-tight text-white">
          PMR <span className="text-gradient">SERVICE</span>
        </span>
      </span>
    </a>
  );
}
