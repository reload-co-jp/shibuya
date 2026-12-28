import { Archivo, Yellowtail, Zen_Maru_Gothic } from "next/font/google"

// 見出し(丸ゴシック)。和文は分割配信されるためpreloadしない
export const heading = Zen_Maru_Gothic({
  weight: ["700", "900"],
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--font-heading-jp",
})

// 日付の数字など欧文見出し用のディスプレイサンセリフ
export const display = Archivo({
  weight: ["800", "900"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
})

// ロゴ・欧文小見出し用の筆記体(シティポップのジャケット風)
export const script = Yellowtail({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-script-en",
})
