"use client"

import { useEffect, useState, useCallback } from "react"
import { usePathname, useSearchParams } from "next/navigation"

export default function ProgressBar() {
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(false)
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const start = useCallback(() => {
    setVisible(true)
    setProgress(20)
    const t1 = setTimeout(() => setProgress(60), 200)
    const t2 = setTimeout(() => setProgress(80), 600)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])

  const done = useCallback(() => {
    setProgress(100)
    const t = setTimeout(() => { setVisible(false); setProgress(0) }, 400)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const cleanup = done()
    return cleanup
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams])

  // Intercepta clicks en links para disparar el inicio
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("a")
      if (!target) return
      const href = target.getAttribute("href")
      if (!href || href.startsWith("#") || href.startsWith("http")) return
      if (href !== pathname) start()
    }
    document.addEventListener("click", handler)
    return () => document.removeEventListener("click", handler)
  }, [pathname, start])

  if (!visible) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] h-[2px] bg-transparent">
      <div
        className="h-full bg-zinc-900 transition-all duration-300 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}
