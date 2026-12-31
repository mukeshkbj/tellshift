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

interface MapViewProps {
  children?: ReactNode
}

function MapView({ children }: MapViewProps) {
  const { bounds } = outline
  const width = bounds.max.x - bounds.min.x
  const height = bounds.max.y - bounds.min.y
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
      viewBox={`${bounds.min.x - 300} ${bounds.min.y - 300} ${width + 600} ${height + 600}`}
      preserveAspectRatio="xMidYMid meet"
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
      {outline.labels.map((label, index) => {
        const point = toSvg(label, bounds)
        return (
          <text
            key={`${label.text}-${index}`}
            x={point.x}
            y={point.y}
            fill="var(--ink-3)"
            fontSize={260}
            letterSpacing={20}
            textAnchor="middle"
          >
            {label.text.toUpperCase()}
          </text>
        )
      })}
      {children}
    </svg>
  )
}

export default MapView