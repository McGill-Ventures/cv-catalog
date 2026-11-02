import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "McGill Ventures CV Catalogue";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const [logo, bold, regular] = await Promise.all([
    readFile(join(process.cwd(), "public/logo.png"), "base64"),
    readFile(join(process.cwd(), "src/lib/fonts/Inter-Bold.ttf")),
    readFile(join(process.cwd(), "src/lib/fonts/Inter-Regular.ttf")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "white",
          borderTop: "16px solid #581c87",
        }}
      >
        <img src={`data:image/png;base64,${logo}`} width={430} height={50} alt="" />
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 104, fontWeight: 700, letterSpacing: -4, color: "#0f172a", lineHeight: 1 }}>
            CV Catalogue
          </div>
          <div style={{ fontSize: 38, color: "#475569" }}>Your CV, in front of VC firms and startups.</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: bold, weight: 700, style: "normal" },
        { name: "Inter", data: regular, weight: 400, style: "normal" },
      ],
    },
  );
}
