import Image from "next/image";

// Portrait in an arch, like the gateways of the maquette. The photograph is
// untouched: its blacks are only tinted aubergine in CSS (.portrait).
export default function Portrait({ sizes, className = "" }: { sizes: string; className?: string }) {
  return (
    <div className={`portrait ${className}`}>
      <Image
        src="/portrait.webp"
        alt="Portrait de Néhémie Gandonou"
        width={720}
        height={1082}
        sizes={sizes}
      />
    </div>
  );
}
