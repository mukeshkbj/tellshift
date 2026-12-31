import type { ReactNode } from 'react'
import { outline } from './data'
import type { Bounds, Coordinate } from './schema'
import './MapView.css'

export function toSvg(point: Coordinate, bounds: Bounds): Coordinate {
  return {
    x: point.x,
    y: bounds.max.y + bounds.min.y - point.y,
  }
}

export function viewBoxFor(bounds: Bounds, focus: Coordinate | null): string {
  if (focus) {
    const center = toSvg(focus, bounds)
    const size = 4000
    return `${center.x - size / 2} ${center.y - size / 2} ${size} ${size}`
  }

  const width = bounds.max.x - bounds.min.x
  const height = bounds.max.y - bounds.min.y
  return `${bounds.min.x - 1200} ${bounds.min.y - 300} ${width + 2400} ${height + 600}`
}

interface MapViewProps {
  children?: ReactNode
  focus?: Coordinate | null
  preserveAspectRatio?: 'xMidYMid meet' | 'xMidYMid slice'
}

function MapView({ children, focus = null, preserveAspectRatio = 'xMidYMid meet' }: MapViewProps) {
  const { bounds } = outline
  const path = outline.rings
    .map((ring) => {
      const [first, ...rest] = ring
      if (!first) return ''

      const start = toSvg({ x: first[0], y: first[1] }, bounds)
      const segments = rest.map(([x, y]) => {
        const point = toSvg({ x, y }, bounds)
        return `L ${point.x} ${point.y}`
      })

      return `M ${start.x} ${start.y} ${segments.join(' ')} Z`
    })
    .filter(Boolean)
    .join(' ')

  return (
    <svg
      className="map-view"
      viewBox={viewBoxFor(bounds, focus)}
      preserveAspectRatio={preserveAspectRatio}
      role="img"
      aria-label="Lotus outline"
    >
      <path
        d={path}
        fillRule="evenodd"
        fill="var(--ground)"
        stroke="var(--rule)"
        strokeWidth={18}
      />
      {children}
      {outline.labels.map((label, index) => {
        const point = toSvg(label, bounds)
        // Move text, never the measured cast or outline.
        const overlaps =
          focus && Math.abs(label.x - focus.x) < 620 && Math.abs(label.y - focus.y) < 340
        if (overlaps) point.y = toSvg(focus, bounds).y + (label.y > focus.y ? -400 : 505)
        return (
          <text
            key={`${label.text}-${index}`}
            x={point.x}
            y={point.y}
            fill="var(--ink-3)"
            stroke="var(--paper)"
            strokeWidth={40}
            paintOrder="stroke"
            fontSize={focus ? 140 : 260}
            letterSpacing={20}
            textAnchor="middle"
          >
            {label.text.toUpperCase()}
          </text>
        )
      })}
    </svg>
  )
}

export default MapView
