import { FC } from "react"

// SHIBUYA JOURNAL ワードマーク。色はcurrentColor、アクセント色は句点の丸とルールのみ。
// textLengthで欧文幅を固定し、フォント未読込時も崩れないようにする
export const Logo: FC<{ sub: string; className?: string }> = ({
  sub,
  className,
}) => (
  <svg
    aria-label={`SHIBUYA JOURNAL ${sub}`}
    className={`logo${className ? ` ${className}` : ""}`}
    role="img"
    viewBox="0 0 280 64"
  >
    <text
      className="logo__en"
      lengthAdjust="spacingAndGlyphs"
      textLength="256"
      x="2"
      y="32"
    >
      Shibuya Journal
    </text>
    <circle className="logo__accent" cx="269" cy="26" r="4" />
    <rect className="logo__accent" height="1.5" width="22" x="0" y="54.5" />
    <text className="logo__ja" x="30" y="60">
      {sub}
    </text>
  </svg>
)
