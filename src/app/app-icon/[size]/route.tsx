import { ImageResponse } from "next/og";

// Ícono de la app (casita con ✓), dibujado sin depender de internet.
// /app-icon/180 → apple-touch-icon, /app-icon/512 → manifiesto, /app-icon/64 → favicon.

const SIZES = new Set([64, 180, 192, 512]);

export async function GET(_req: Request, ctx: RouteContext<"/app-icon/[size]">) {
  const { size: raw } = await ctx.params;
  const size = SIZES.has(Number(raw)) ? Number(raw) : 180;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(145deg, #FF9F0A 0%, #FF5E3A 100%)",
        }}
      >
        <svg width={size * 0.66} height={size * 0.66} viewBox="0 0 100 100">
          <path d="M50 12 L90 46 H80 V88 H20 V46 H10 Z" fill="#ffffff" stroke="#ffffff" strokeWidth="4" strokeLinejoin="round" />
          <path
            d="M33 64 L45 76 L68 52"
            fill="none"
            stroke="#FF6A2B"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    {
      width: size,
      height: size,
      headers: { "Cache-Control": "public, max-age=604800" },
    },
  );
}
