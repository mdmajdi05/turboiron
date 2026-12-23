import Image from "next/image";

function brandInitials(name: string): string {
  const words = name.replace(/[^a-zA-Z0-9\s]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "TI";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function BrandMark({
  name,
  logo,
  size = 32,
  className,
}: {
  name: string;
  logo?: string;
  size?: number;
  className?: string;
}) {
  if (logo) {
    return (
      <Image
        src={logo}
        alt=""
        width={size}
        height={size}
        unoptimized
        aria-hidden="true"
        className={`brand-logo-img${className ? ` ${className}` : ""}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      className={`brand-monogram${className ? ` ${className}` : ""}`}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.34)) }}
      aria-hidden="true"
    >
      {brandInitials(name)}
    </span>
  );
}
