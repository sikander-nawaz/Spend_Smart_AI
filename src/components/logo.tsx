import Image from "next/image";

export function Logo({ size = 36, className = "" }: { size?: number; className?: string }) {
  return <Image src="/logo.png" alt="" width={size} height={size} priority className={`logo ${className}`} />;
}
