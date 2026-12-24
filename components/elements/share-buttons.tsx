"use client"

import { FC, useEffect, useState } from "react"

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
  }
}

type ShareMethod = "x" | "facebook" | "line" | "copy_link"

const shareLinks = (
  url: string,
  title: string
): { method: ShareMethod; label: string; href: string }[] => [
  {
    method: "x",
    label: "X",
    href: `https://x.com/intent/tweet?${new URLSearchParams({ text: title, url })}`,
  },
  {
    method: "facebook",
    label: "Facebook",
    href: `https://www.facebook.com/sharer/sharer.php?${new URLSearchParams({ u: url })}`,
  },
  {
    method: "line",
    label: "LINE",
    href: `https://social-plugins.line.me/lineit/share?${new URLSearchParams({ url })}`,
  },
]

export const ShareButtons: FC<{
  contentId: number
  title: string
  url: string
  labels: { heading: string; copy: string; copied: string; copyFailed: string }
}> = ({ contentId, title, url, labels }) => {
  const [copyResult, setCopyResult] = useState<"copied" | "copyFailed">()

  useEffect(() => {
    if (!copyResult) return
    const timer = setTimeout(() => setCopyResult(undefined), 2000)
    return () => clearTimeout(timer)
  }, [copyResult])

  // GA4の推奨イベント「share」。広告ブロッカー等でgtagが無い場合は何もしない
  const track = (method: ShareMethod) =>
    window.gtag?.("event", "share", {
      method,
      content_type: "article",
      item_id: String(contentId),
    })

  const copy = async () => {
    track("copy_link")
    try {
      await navigator.clipboard.writeText(url)
      setCopyResult("copied")
    } catch {
      setCopyResult("copyFailed")
    }
  }

  return (
    <div aria-label={labels.heading} className="share" role="group">
      <span aria-hidden="true" className="share__heading">
        {labels.heading}
      </span>
      {shareLinks(url, title).map(({ method, label, href }) => (
        <a
          className="share__button"
          href={href}
          key={method}
          onClick={() => track(method)}
          rel="noopener noreferrer"
          target="_blank"
        >
          {label}
        </a>
      ))}
      <button className="share__button" onClick={copy} type="button">
        <span aria-live="polite">{labels[copyResult ?? "copy"]}</span>
      </button>
    </div>
  )
}
