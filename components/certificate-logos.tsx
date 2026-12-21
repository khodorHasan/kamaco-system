/* eslint-disable @next/next/no-img-element */

const H = 62; // logo height in px, adjust to taste

export function LeftLogo() {
  return (
    <img
      src="/logo.webp"
      alt="Kamaco"
      loading="eager"
      decoding="sync"
      style={{ height: H, width: "auto", objectFit: "contain", display: "block" }}
    />
  );
}

export function RightLogos() {
  const img = (src: string, alt: string, h: number) => (
    <img
      src={src}
      alt={alt}
      loading="eager"
      decoding="sync"
      style={{ height: h, width: "auto", objectFit: "contain", display: "block" }}
    />
  );

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      {img("/prs-logo.png", "PRS", H)}
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {img("/intlreg-logo.png", "INTLREG", H / 2 - 2)}
        {img("/irclass-logo.png", "IR Class", H / 2 - 2)}
      </div>
    </div>
  );
}