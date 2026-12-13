import type { QrCodeData } from "@/lib/qr";

export interface QrCodeSvgProps {
  qr: QrCodeData;
  label: string;
  className?: string;
}

export function QrCodeSvg({ qr, label, className = "" }: QrCodeSvgProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${qr.totalSize} ${qr.totalSize}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className={["block aspect-square h-auto w-full bg-white", className]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Always render pure black modules on pure white with the 4-module quiet zone for reliable scanning. */}
      <rect
        x={0}
        y={0}
        width={qr.totalSize}
        height={qr.totalSize}
        fill="#ffffff"
      />
      <path d={qr.pathData} fill="#000000" />
    </svg>
  );
}
