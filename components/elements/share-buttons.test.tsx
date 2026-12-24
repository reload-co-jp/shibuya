import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { ShareButtons } from "./share-buttons"

const url = "https://example.com/content/1/"
const setup = () =>
  render(
    <ShareButtons
      contentId={1}
      labels={{
        heading: "シェア",
        copy: "コピー",
        copied: "完了",
        copyFailed: "失敗",
      }}
      title="渋谷 & 原宿"
      url={url}
    />
  )
const shareEvent = (method: string) => [
  "event",
  "share",
  { method, content_type: "article", item_id: "1" },
]

describe("ShareButtons", () => {
  const gtag = vi.fn()
  const writeText = vi.fn()

  beforeEach(() => {
    window.gtag = gtag
    writeText.mockResolvedValue(undefined)
    vi.stubGlobal("navigator", { clipboard: { writeText } })
  })
  afterEach(() => {
    cleanup()
    vi.resetAllMocks()
    vi.unstubAllGlobals()
    delete window.gtag
  })

  it.each([
    ["X", "x", "url"],
    ["Facebook", "facebook", "u"],
    ["LINE", "line", "url"],
  ])("%sのリンクに記事URLを含み、クリックで計測する", (name, method, key) => {
    setup()
    const link = screen.getByRole<HTMLAnchorElement>("link", { name })
    expect(new URL(link.href).searchParams.get(key)).toBe(url)
    fireEvent.click(link)
    expect(gtag.mock.calls).toEqual([shareEvent(method)])
  })

  it("Xにはタイトルも渡す", () => {
    setup()
    const link = screen.getByRole<HTMLAnchorElement>("link", { name: "X" })
    expect(new URL(link.href).searchParams.get("text")).toBe("渋谷 & 原宿")
  })

  it("URLをコピーして計測する", async () => {
    setup()
    fireEvent.click(screen.getByRole("button"))
    expect(await screen.findByText("完了")).toBeTruthy()
    expect(writeText).toHaveBeenCalledWith(url)
    expect(gtag.mock.calls).toEqual([shareEvent("copy_link")])
  })

  it("gtagが無く、コピーに失敗しても動作する", async () => {
    delete window.gtag
    writeText.mockRejectedValue(new Error("denied"))
    setup()
    fireEvent.click(screen.getByRole("button"))
    expect(await screen.findByText("失敗")).toBeTruthy()
  })
})
