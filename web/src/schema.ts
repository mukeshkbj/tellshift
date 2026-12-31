export interface Coordinate {
  x: number
  y: number
}

export interface Bounds {
  min: Coordinate
  max: Coordinate
}

export interface Geometry {
  radius_cm: number
  yaw_deg: number
}

export interface MapPlayed {
  series_id: string
  date: string
  opponent: string
  later: boolean
}

export interface Anchor {
  x: number
  y: number
  z: number
  yaw: number
  map: number
  round: number
}

export interface StripCell {
  k: number
  n: number
  eligible: boolean
  agent_played: string | null
}

export interface Frozen {
  k: number
  n: number
  any: number
}

export type Label =
  | 'one_map'
  | 'sensitive'
  | 'holds'
  | 'dropped'
  | 'declined_uncertain'
  | 'inconclusive'
  | 'too_little_data'
  | 'no_later_data'

export interface Revealed {
  k: number
  n: number
  any: number
  later_range?: [number, number]
  maps: number
  label: Label
  label_text: string
  delta_pts: number | null
  shuffle_p: number | null
}

export interface RoundRow {
  map: number
  round: number
  outside_window?: boolean
  hit: boolean
  t: number | null
  cast: {
    x: number
    y: number
    z: number
    yaw: number
  } | null
}

export interface Setup {
  id: string
  player: string
  player_id: string
  agent: string
  ability: string
  anchor: Anchor
  strip: StripCell[]
  frozen: Frozen
  revealed: Revealed
  rounds: RoundRow[]
}

export interface Preset {
  schema: 1
  id: string
  team: string
  map: string
  bounds: Bounds
  geometry: Geometry
  cutoff_index: number
  maps: MapPlayed[]
  setups: Setup[]
}

export interface Outline {
  map: string
  bounds: Bounds
  rings: [number, number][][]
  labels: { text: string; x: number; y: number }[]
  source: string
}