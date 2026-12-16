import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site-config";

export const alt = site.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The card WhatsApp, Facebook and others show when someone shares a link. */
export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public/logo-wide.png"), "base64");
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 48,
          background: "linear-gradient(160deg, #ffffff 55%, #ffedd5)",
        }}
      >
        {/* eslint-disable-next-line jsx-a11y/alt-text -- drawn into a PNG, not a page */}
        <img src={`data:image/png;base64,${logo}`} width={900} height={217} />
        <div style={{ fontSize: 42, color: "#1a1a1a" }}>Live online classes for Classes 1 to 8</div>
      </div>
    ),
    size,
  );
}
