import Link from "next/link";
import Image from "next/image";

export function Brand({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link href="/dashboard" className={`brand-lockup${light ? " brand-light" : ""}`} aria-label="Awa Logistics home">
      <Image className="brand-mark" src="/logo.png" alt="Awa Logistics mark" width={48} height={48} priority />
      {!compact && <span className="brand-wordmark"><span className="brand-name">Awa Logistics</span><span className="brand-caption">Prepared by Nosyra Digital</span></span>}
    </Link>
  );
}
