import { outline } from './data'
import { toSvg } from './MapView'
import type { Bounds, Coordinate, Geometry, MapPlayed, Setup } from './schema'

const CAST_DISTANCE_CM = 900

function pointAtYaw(
  anchor: Coordinate,
  yaw: number,
  distance: number,
  bounds: Bounds,
): Coordinate {
  const radians = (yaw * Math.PI) / 180
  return toSvg(
    {
      x: anchor.x + Math.cos(radians) * distance,
      y: anchor.y + Math.sin(radians) * distance,
    },
    bounds,
  )
}

export function wedgeEndpoints(
  anchor: Coordinate,
  yaw: number,
  halfAngle: number,
  distance: number,
  bounds: Bounds,
): [Coordinate, Coordinate] {
  return [
    pointAtYaw(anchor, yaw - halfAngle, distance, bounds),
    pointAtYaw(anchor, yaw + halfAngle, distance, bounds),
  ]
}

interface SetupMarkProps {
  setup: Setup
  geometry: Geometry
  maps: MapPlayed[]
  revealed: boolean
}

function SetupMark({ setup, geometry, maps, revealed }: SetupMarkProps) {
  const anchor = toSvg(setup.anchor, outline.bounds)
  const [wedgeStart, wedgeEnd] = wedgeEndpoints(
    setup.anchor,
    setup.anchor.yaw,
    geometry.yaw_deg,
    CAST_DISTANCE_CM,
    outline.bounds,
  )
  const aimEnd = pointAtYaw(setup.anchor, setup.anchor.yaw, CAST_DISTANCE_CM, outline.bounds)

  return (
    <g className="setup-mark" aria-label={`Setup by ${setup.player}`}>
      {setup.rounds.map((round) => {
        if (!round.hit || !round.cast || maps[round.map]?.later !== false) return null
        const cast = toSvg(round.cast, outline.bounds)
        return (
          <circle
            key={`${round.map}-${round.round}`}
            data-match-round={round.round}
            cx={cast.x}
            cy={cast.y}
            r={45}
            fill="var(--accent)"
            opacity={0.45}
          />
        )
      })}
      {revealed &&
        setup.rounds.map((round) => {
          if (!round.cast || maps[round.map]?.later !== true) return null
          const cast = toSvg(round.cast, outline.bounds)
          return (
            <circle
              key={`${round.map}-${round.round}`}
              cx={cast.x}
              cy={cast.y}
              r={55}
              fill="none"
              strokeWidth={16}
              stroke={round.hit ? 'var(--accent)' : 'var(--ink)'}
            />
          )
        })}
      <circle
        cx={anchor.x}
        cy={anchor.y}
        r={geometry.radius_cm}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={14}
        strokeDasharray="40 30"
      />
      <path
        d={`M ${anchor.x} ${anchor.y} L ${wedgeStart.x} ${wedgeStart.y} A ${CAST_DISTANCE_CM} ${CAST_DISTANCE_CM} 0 0 0 ${wedgeEnd.x} ${wedgeEnd.y} Z`}
        fill="var(--accent)"
        opacity={0.22}
      />
      <line
        x1={anchor.x}
        y1={anchor.y}
        x2={aimEnd.x}
        y2={aimEnd.y}
        stroke="var(--accent)"
        strokeWidth={18}
      />
      <circle
        cx={anchor.x}
        cy={anchor.y}
        r={70}
        fill="var(--accent)"
        stroke="var(--paper)"
        strokeWidth={20}
      />
    </g>
  )
}

export default SetupMark