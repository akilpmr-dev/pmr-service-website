import type { CSSProperties, ReactNode } from "react";

/** Above-the-fold entrance: a CSS animation that starts with the first paint (no JavaScript, never holds content back). */
export default function Enter({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <div className={`enter ${className}`} style={{ "--enter-delay": `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
}
