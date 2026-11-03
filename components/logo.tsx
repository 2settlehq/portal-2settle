import Image from "next/image";

// Source image is 504 x 148.
export function Logo({ height = 40, priority = false }: { height?: number; priority?: boolean }) {
  return (
    <Image
      src="/2settle-logo.png"
      alt="2settle"
      width={Math.round((504 / 148) * height)}
      height={height}
      priority={priority}
    />
  );
}
