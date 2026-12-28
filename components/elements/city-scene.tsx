import { FC } from "react"

// 建物の窓。壁面の内側に等間隔で並べる
const Windows: FC<{
  x: number
  y: number
  cols: number
  rows: number
  w: number
  h: number
  gapX: number
  gapY: number
  fill: string
}> = ({ x, y, cols, rows, w, h, gapX, gapY, fill }) => (
  <path
    d={Array.from({ length: rows * cols }, (_, i) => {
      const left = x + (i % cols) * (w + gapX)
      const top = y + Math.floor(i / cols) * (h + gapY)
      return `M${left} ${top}h${w}v${h}h${-w}z`
    }).join("")}
    fill={fill}
  />
)

const Palm: FC<{ x: number; y: number; scale: number }> = ({ x, y, scale }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-7 0C-4-90 4-170 20-250l9 2C18-168 10-88 9 0z" fill="#8a5a4a" />
    <path d="M2 0C4-90 12-170 25-249l4 1C18-168 10-88 9 0z" fill="#5a3b4c" />
    <g fill="#0d6b67">
      <path d="M24-250c-34-34-78-34-108 2 14-6 22-6 30-4-10 4-18 12-22 24 14-12 26-14 36-12-6 6-10 14-10 24 18-24 44-34 74-34z" />
      <path d="M24-250c34-36 80-34 108 6-14-8-22-8-32-6 12 6 18 14 22 26-14-12-26-16-36-14 6 6 8 14 8 24-16-24-40-34-70-36z" />
      <path d="M24-250c-2-44-34-70-74-66 12 4 18 8 22 16-12-2-22 0-30 8 16-2 28 2 34 10-8 0-14 4-18 10 26-4 48 4 66 22z" />
    </g>
    <g fill="#2fae8f">
      <path d="M24-250c4-46 38-70 78-62-12 2-18 8-22 14 12 0 22 4 28 12-14-4-26-2-34 6 8 2 14 6 16 12-24-4-46 2-66 18z" />
      <path d="M24-250c-28 8-46 34-46 72 6-12 12-18 20-20-2 10 0 18 4 26 2-32 12-54 22-78z" />
      <path d="M24-250c26 12 42 40 36 78-4-12-10-20-18-22 0 10-2 18-8 24 2-32-4-56-10-80z" />
    </g>
  </g>
)

const Cloud: FC<{ x: number; y: number; scale: number }> = ({
  x,
  y,
  scale,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path
      d="M0 0c-8-34 26-56 54-44 4-44 62-62 92-28 22-50 104-46 116 10 34-14 70 8 66 40 26-4 40 8 40 22z"
      fill="#fff"
    />
    <path
      d="M0 0c40-14 74-6 100-14 34-12 58 4 92-8 36-12 62 6 92 0 34-6 62 2 84 22z"
      fill="#bfe6f2"
    />
  </g>
)

// 80年代シティポップのレコードジャケット風に描いた、真昼の渋谷スクランブル交差点。
// 画面幅が狭いときは左右が切れるため、主要な建物は中央寄りに置く
export const CityScene: FC<{ label: string }> = ({ label }) => (
  <svg
    aria-label={label}
    className="hero__scene"
    preserveAspectRatio="xMidYMax slice"
    role="img"
    viewBox="0 0 1600 720"
  >
    <defs>
      <linearGradient id="scene-sky" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#0a5cab" />
        <stop offset="0.45" stopColor="#1f86cf" />
        <stop offset="0.78" stopColor="#7fd0e8" />
        <stop offset="1" stopColor="#e6f7ee" />
      </linearGradient>
      <linearGradient id="scene-glass" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#2b9bd6" />
        <stop offset="1" stopColor="#a5e4ea" />
      </linearGradient>
    </defs>
    <rect fill="url(#scene-sky)" height="580" width="1600" />
    <path d="M1600 24 1100 130l500-94z" fill="#fff" opacity="0.85" />
    <Cloud scale={1.25} x={1130} y={400} />
    <Cloud scale={0.8} x={610} y={430} />
    <Cloud scale={0.9} x={-60} y={470} />

    {/* 遠景 */}
    <path
      d="M0 580V474h70v-22h64v44h70v-30h84v40h60v-54h52v38h90v-22h70v34h80v-56h66v40h84v-26h100v44h90v-60h80v34h130v-44h90v50h120v-30h100v166z"
      fill="#8ccfe3"
    />

    {/* 左手のビル */}
    <path d="M40 462h170v118H40z" fill="#fff6df" />
    <path d="M210 462l44 14v104h-44z" fill="#e3a58f" />
    <Windows
      cols={5}
      fill="#2a8fb8"
      gapX={10}
      gapY={12}
      h={14}
      rows={4}
      w={20}
      x={55}
      y={478}
    />
    <path d="M290 490h200v90H290z" fill="#f47c6b" />
    <path d="M490 490l36 12v78h-36z" fill="#b0446a" />
    <path
      d="M290 504h200v8H290zM290 526h200v8H290zM290 548h200v8H290z"
      fill="#ffe1cf"
    />

    {/* 中央のビル */}
    <path d="M590 412h150v168H590z" fill="#fff" />
    <path d="M740 412l46 18v150h-46z" fill="#6aa9cf" />
    <Windows
      cols={4}
      fill="#1f86cf"
      gapX={12}
      gapY={12}
      h={14}
      rows={6}
      w={22}
      x={605}
      y={430}
    />
    <path d="M624 372h84v32h-84z" fill="#ffcf3f" />
    <path d="M636 404h6v8h-6zM690 404h6v8h-6z" fill="#12305a" />
    <circle cx="666" cy="388" fill="#e2405c" r="10" />
    <path d="M790 480h104v100H790z" fill="#ffcf3f" />
    <path d="M800 496h84v12h-84zM800 520h84v12h-84z" fill="#12305a" />

    {/* 円筒のファッションビル */}
    <path d="M880 366c0-22 144-22 144 0v214H880z" fill="#fff" />
    <path d="M976 351c30 3 48 8 48 15v214h-48z" fill="#a9cfe2" />
    <path
      d="M880 394c40 14 104 14 144 0v12c-40 14-104 14-144 0zM880 424c40 14 104 14 144 0v12c-40 14-104 14-144 0z"
      fill="#e2405c"
    />
    <path
      d="M880 470c40 12 104 12 144 0v6c-40 12-104 12-144 0zM880 494c40 12 104 12 144 0v6c-40 12-104 12-144 0zM880 518c40 12 104 12 144 0v6c-40 12-104 12-144 0z"
      fill="#7fbfd8"
    />

    {/* 右手の高層ビル */}
    <path d="M1120 176h150v404h-150z" fill="url(#scene-glass)" />
    <path d="M1270 176l54 26v378h-54z" fill="#12457f" />
    <path d="M1120 176h150v14h-150z" fill="#fff" />
    <Windows
      cols={1}
      fill="#d9f4f5"
      gapX={0}
      gapY={20}
      h={4}
      rows={15}
      w={150}
      x={1120}
      y={212}
    />
    <path d="M1130 580 1250 190h16L1160 580z" fill="#fff" opacity="0.35" />
    <path d="M1360 330h180v250h-180z" fill="#fff6df" />
    <path d="M1540 330l60 24v226h-60z" fill="#e3a58f" />
    <Windows
      cols={5}
      fill="#2a8fb8"
      gapX={11}
      gapY={14}
      h={18}
      rows={7}
      w={20}
      x={1377}
      y={352}
    />

    {/* 交差点 */}
    <path d="M0 572h1600v148H0z" fill="#6f7fa8" />
    <path d="M0 572h1600v12H0z" fill="#f3ead2" />
    <path
      d="M0 720h70l190-108h-34zM140 720h80l150-108h-34zM290 720h80l110-108h-34zM440 720h80l70-108h-34zM590 720h80l30-108h-34zM740 720h80l-10-108h-34zM890 720h80l-50-108h-34zM1040 720h80l-90-108h-34zM1190 720h80l-130-108h-34zM1340 720h80l-170-108h-34zM1490 720h80l-210-108h-34z"
      fill="#fff"
    />
    <path d="M1100 584h500v136h-150z" fill="#12305a" opacity="0.22" />

    {/* オープンカー */}
    <g transform="translate(690 640)">
      <path d="M4 32h252l-10 12H18z" fill="#12305a" opacity="0.45" />
      <path d="M150-10 128-36h7l26 26z" fill="#12305a" />
      <path d="M62-10c0-16 8-20 22-20l4 20z" fill="#fff6df" />
      <path
        d="M0 6C2-8 20-12 60-12h104c40 2 78 8 88 20l4 18H4C-2 22-2 14 0 6z"
        fill="#e2405c"
      />
      <path d="M2 12h252l3 14H4c-3-4-3-10-2-14z" fill="#a62554" />
      <path d="M4 8h246v3H3z" fill="#fff" />
      <circle cx="54" cy="28" fill="#12305a" r="17" />
      <circle cx="54" cy="28" fill="#fff" r="8" />
      <circle cx="204" cy="28" fill="#12305a" r="17" />
      <circle cx="204" cy="28" fill="#fff" r="8" />
    </g>

    <Palm scale={1.05} x={1068} y={600} />
    <Palm scale={1.5} x={1460} y={690} />
    <Palm scale={0.62} x={545} y={596} />
  </svg>
)
