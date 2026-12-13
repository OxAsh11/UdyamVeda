'use client'

import { useEffect, useRef, useState } from 'react'

type Tip = { name: string; total: string; mix: string; x: number; y: number }

/**
 * Hover and focus label for the India map. It reads the data-name, data-total
 * and data-mix attributes the server put on each state, so the outline itself
 * never ships as JavaScript. Without JS the map still links and has titles.
 */
export function MapTooltip() {
  const ref = useRef<HTMLDivElement>(null)
  const [tip, setTip] = useState<Tip | null>(null)

  useEffect(() => {
    const figure = ref.current?.parentElement
    if (!figure) return
    const show = (target: EventTarget | null, x?: number, y?: number) => {
      const state = target instanceof Element ? target.closest<SVGElement>('[data-name]') : null
      if (!state || !figure.contains(state)) return setTip(null)
      const box = figure.getBoundingClientRect()
      const at = x === undefined || y === undefined ? state.getBoundingClientRect() : null
      // Keep the label's centre far enough from the edges that it is not cut off.
      const edge = Math.min(120, box.width / 2)
      const left = (at ? at.left + at.width / 2 : x!) - box.left
      setTip({
        name: state.dataset.name ?? '',
        total: state.dataset.total ?? '',
        mix: state.dataset.mix ?? '',
        x: Math.min(Math.max(left, edge), box.width - edge),
        y: (at ? at.top : y!) - box.top,
      })
    }
    const onMove = (event: PointerEvent) => show(event.target, event.clientX, event.clientY)
    const onFocus = (event: FocusEvent) => show(event.target)
    const hide = () => setTip(null)
    figure.addEventListener('pointermove', onMove)
    figure.addEventListener('pointerleave', hide)
    figure.addEventListener('focusin', onFocus)
    figure.addEventListener('focusout', hide)
    return () => {
      figure.removeEventListener('pointermove', onMove)
      figure.removeEventListener('pointerleave', hide)
      figure.removeEventListener('focusin', onFocus)
      figure.removeEventListener('focusout', hide)
    }
  }, [])

  return (
    <div ref={ref} className="pt-map-tip" aria-hidden="true" hidden={!tip} style={tip ? { left: tip.x, top: tip.y } : undefined}>
      {tip && (
        <>
          <strong>{tip.name}</strong> · {tip.total}
          {tip.mix && <span>{tip.mix}</span>}
        </>
      )}
    </div>
  )
}
