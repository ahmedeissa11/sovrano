import { useId } from 'react'

export type ArtMode = 'watch' | 'cuff' | 'links' | 'ring'

interface BrandArtProps {
  mode: ArtMode
  /** Seed for subtle variation (e.g. product id). */
  seed?: string
  /** Larger champagne glow — for hero / banner contexts. */
  glow?: boolean
  className?: string
}

/** Simple deterministic RNG so each product renders stable, varied art. */
function hashSeed(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function mulberry32(a: number) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const CX = 200
const CY = 250

/** Watch face motif. */
function WatchFace({ rand }: { rand: () => number }) {
  const r = 116
  const ticks = Array.from({ length: 60 }, (_, i) => i)
  const hourAngle = rand() * 360
  const minAngle = rand() * 360
  return (
    <g stroke="#c8a96a" fill="none" strokeWidth={1.1} strokeLinecap="round">
      {/* bezel */}
      <circle cx={CX} cy={CY} r={r} strokeWidth={1.4} opacity={0.95} />
      <circle cx={CX} cy={CY} r={r - 9} opacity={0.35} />
      {/* ticks */}
      {ticks.map((i) => {
        const a = (i / 60) * Math.PI * 2 - Math.PI / 2
        const cardinal = i % 15 === 0
        const inner = cardinal ? r - 18 : r - 12
        const outer = r - 6
        return (
          <line
            key={i}
            x1={CX + inner * Math.cos(a)}
            y1={CY + inner * Math.sin(a)}
            x2={CX + outer * Math.cos(a)}
            y2={CY + outer * Math.sin(a)}
            strokeWidth={cardinal ? 1.4 : 0.7}
            opacity={cardinal ? 0.9 : 0.4}
          />
        )
      })}
      {/* sub-dial */}
      <circle cx={CX} cy={CY + 46} r={22} opacity={0.4} />
      <line x1={CX} y1={CY + 46} x2={CX + 14} y2={CY + 46} opacity={0.5} />
      {/* hands */}
      <g transform={`rotate(${hourAngle} ${CX} ${CY})`}>
        <line x1={CX} y1={CY} x2={CX} y2={CY - 52} strokeWidth={2.2} opacity={0.92} />
      </g>
      <g transform={`rotate(${minAngle} ${CX} ${CY})`}>
        <line x1={CX} y1={CY} x2={CX} y2={CY - 82} strokeWidth={1.6} opacity={0.8} />
      </g>
      <circle cx={CX} cy={CY} r={3.4} fill="#d8bd8c" stroke="none" />
      {/* crown */}
      <line x1={CX + r} y1={CY} x2={CX + r + 12} y2={CY} strokeWidth={2} opacity={0.7} />
      <rect x={CX + r + 10} y={CY - 4} width={8} height={8} stroke="#c8a96a" opacity={0.6} />
    </g>
  )
}

/** Curb / chain-link motif (used for chains & bracelets). */
function ChainLinks({ rand, vertical = false }: { rand: () => number; vertical?: boolean }) {
  const count = 7
  const spread = 150
  const links = Array.from({ length: count }, (_, i) => i)
  return (
    <g stroke="#c8a96a" fill="none" strokeWidth={1.3} strokeLinejoin="round">
      {links.map((i) => {
        const t = i / (count - 1)
        const offset = (t - 0.5) * spread
        const x = vertical ? CX : CX + offset
        const y = vertical ? CY + offset : CY
        const rot = (i % 2 === 0 ? 0 : 90) + (vertical ? 90 : 0)
        const w = vertical ? 26 : 40
        const h = vertical ? 40 : 26
        return (
          <rect
            key={i}
            x={x - w / 2}
            y={y - h / 2}
            width={w}
            height={h}
            rx={h / 2}
            transform={`rotate(${rot} ${x} ${y})`}
            opacity={0.55 + rand() * 0.4}
          />
        )
      })}
    </g>
  )
}

/** Cuff / bangle motif. */
function Cuff() {
  const rx = 120
  const ry = 96
  const gap = 0.32 // radians gap at bottom
  const start = Math.PI / 2 + gap
  const end = Math.PI / 2 - gap + Math.PI * 2
  return (
    <g stroke="#c8a96a" fill="none" strokeWidth={2} strokeLinecap="round">
      <path d={`M ${CX + rx * Math.cos(start)} ${CY + ry * Math.sin(start)} A ${rx} ${ry} 0 1 1 ${CX + rx * Math.cos(end)} ${CY + ry * Math.sin(end)}`} opacity={0.9} />
      <path d={`M ${CX + (rx - 12) * Math.cos(start)} ${CY + (ry - 10) * Math.sin(start)} A ${rx - 12} ${ry - 10} 0 1 1 ${CX + (rx - 12) * Math.cos(end)} ${CY + (ry - 10) * Math.sin(end)}`} opacity={0.4} />
      {/* end caps */}
      <line x1={CX + rx * Math.cos(start)} y1={CY + ry * Math.sin(start)} x2={CX + (rx - 12) * Math.cos(start)} y2={CY + (ry - 10) * Math.sin(start)} opacity={0.7} />
      <line x1={CX + rx * Math.cos(end)} y1={CY + ry * Math.sin(end)} x2={CX + (rx - 12) * Math.cos(end)} y2={CY + (ry - 10) * Math.sin(end)} opacity={0.7} />
      {/* brush detail */}
      <line x1={CX - 60} y1={CY - 30} x2={CX + 60} y2={CY - 30} opacity={0.2} />
      <line x1={CX - 50} y1={CY} x2={CX + 50} y2={CY} opacity={0.2} strokeWidth={0.7} />
    </g>
  )
}

/** Signet ring motif. */
function Ring() {
  const rx = 96
  const ry = 70
  return (
    <g stroke="#c8a96a" fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {/* band (ellipse, bottom heavier) */}
      <ellipse cx={CX} cy={CY + 26} rx={rx} ry={ry} opacity={0.9} />
      <ellipse cx={CX} cy={CY + 26} rx={rx - 12} ry={ry - 9} opacity={0.35} />
      {/* signet face */}
      <rect x={CX - 40} y={CY - 30} width={80} height={56} rx={6} strokeWidth={1.6} opacity={0.95} />
      <rect x={CX - 30} y={CY - 20} width={60} height={36} rx={3} opacity={0.3} />
      <line x1={CX} y1={CY - 12} x2={CX} y2={CY + 8} opacity={0.4} />
    </g>
  )
}

/**
 * Cohesive on-brand SVG art. Fine champagne-gold line motifs on near-black with
 * a soft glow — reads as intentional luxury editorial graphic. Used everywhere a
 * product or banner image is needed, so the catalogue looks complete and premium
 * even before real photography is supplied.
 */
export default function BrandArt({ mode, seed = 'sovrano', glow = false, className = '' }: BrandArtProps) {
  const uid = useId().replace(/:/g, '')
  const rand = mulberry32(hashSeed(seed))

  return (
    <svg
      className={`brandart ${className}`.trim()}
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#141417" />
          <stop offset="55%" stopColor="#0e0e10" />
          <stop offset="100%" stopColor="#0a0a0b" />
        </linearGradient>
        <radialGradient id={`glow-${uid}`} cx="50%" cy="42%" r="60%">
          <stop offset="0%" stopColor="#c8a96a" stopOpacity={glow ? 0.22 : 0.12} />
          <stop offset="45%" stopColor="#c8a96a" stopOpacity={0.04} />
          <stop offset="100%" stopColor="#c8a96a" stopOpacity={0} />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width="400" height="500" fill={`url(#bg-${uid})`} />
      <rect x="0" y="0" width="400" height="500" fill={`url(#glow-${uid})`} />

      <g opacity={0.95}>
        {mode === 'watch' && <WatchFace rand={rand} />}
        {mode === 'links' && <ChainLinks rand={rand} />}
        {mode === 'cuff' && <Cuff />}
        {mode === 'ring' && <Ring />}
      </g>

      {/* subtle monogram watermark */}
      <text
        x="200"
        y="452"
        textAnchor="middle"
        fontFamily="'Cormorant Garamond', Georgia, serif"
        fontSize="13"
        letterSpacing="6"
        fill="#6e695f"
        opacity="0.55"
      >
        SOVRANO
      </text>
    </svg>
  )
}
