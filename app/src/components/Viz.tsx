import type { ReactNode } from 'react'

import type { Viz as VizData } from '@/types/content'
import { cn } from '@/lib/utils'

function stateClass(state?: string) {
  return state ? `is-${state}` : ''
}

export function Viz({ viz }: { viz: VizData }) {
  let stage: ReactNode = null
  let stageClass = 'flex flex-wrap items-end gap-3'

  if (viz.type === 'cells') {
    stageClass = 'flex flex-wrap gap-2'
    stage = viz.items.map((item, index) => (
      <div key={index} className="flex flex-col items-center gap-1">
        <div
          className={cn(
            'grid h-11 min-w-11 place-items-center rounded-lg border border-line bg-raise px-2 font-mono text-[13px]',
            item.state === 'active' && 'border-accent bg-[var(--accent-soft)] text-accent',
            item.state === 'done' && 'border-[var(--green)] text-[var(--green)]'
          )}
        >
          {item.value}
        </div>
        <span className="max-w-[74px] text-center font-mono text-[10px] leading-tight text-dim">
          {item.label}
        </span>
      </div>
    ))
  } else if (viz.type === 'bars') {
    const max = Math.max(...viz.items.map((item) => item.value), 1)
    stageClass = 'flex flex-wrap items-end gap-4 pt-2'
    stage = viz.items.map((item, index) => (
      <div key={index} className="flex w-14 flex-col items-center justify-end gap-1.5">
        <span className="font-mono text-[11px] text-dim">{item.value}</span>
        <div
          className={cn(
            'w-8 rounded-t-md bg-line',
            item.state === 'active' && 'bg-accent',
            item.state === 'done' && 'bg-[var(--green)]'
          )}
          style={{ height: Math.max(10, Math.round((item.value / max) * 96)) }}
        />
        <span className="text-center text-[11px] leading-tight text-dim">{item.label}</span>
      </div>
    ))
  } else if (viz.type === 'stack') {
    stageClass = 'flex w-full flex-col items-stretch gap-1'
    stage = (
      <>
        {[...viz.items].reverse().map((item, index) => (
          <div
            key={index}
            className={cn(
              'rounded-md border border-line bg-raise px-3 py-1.5 text-center font-mono text-xs',
              item.state === 'active' && 'border-accent bg-[var(--accent-soft)] text-accent'
            )}
          >
            {item.value}
          </div>
        ))}
        <div className="rounded-md border border-dashed border-line px-3 py-1 text-center font-mono text-[10px] uppercase tracking-widest text-dim">
          base
        </div>
      </>
    )
  } else if (viz.type === 'grid') {
    const cols = viz.rows[0]?.length ?? 1
    stageClass = 'inline-grid gap-1'
    stage = (
      <div
        className="inline-grid gap-1"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(38px, auto))` }}
      >
        {viz.rows.flatMap((row, rowIndex) =>
          row.map((cell, cellIndex) => {
            const value = cell && typeof cell === 'object' ? cell.value : cell
            const state = cell && typeof cell === 'object' ? cell.state : undefined
            return (
              <div
                key={`${rowIndex}-${cellIndex}`}
                className={cn(
                  'grid h-10 min-w-10 place-items-center rounded-md border border-line bg-raise px-2 font-mono text-xs',
                  stateClass(state) === 'is-active' && 'border-accent bg-[var(--accent-soft)] text-accent',
                  stateClass(state) === 'is-done' && 'border-[var(--green)] text-[var(--green)]'
                )}
              >
                {value}
              </div>
            )
          })
        )}
      </div>
    )
  } else if (viz.type === 'graph') {
    const width = viz.width ?? 420
    const height = viz.height ?? 200
    const byId = new Map(viz.nodes.map((node) => [node.id, node]))
    stageClass = 'w-full'
    stage = (
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img">
        {viz.edges.map(([from, to], index) => {
          const a = byId.get(from)
          const b = byId.get(to)
          if (!a || !b) return null
          return (
            <line
              key={index}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="var(--line)"
              strokeWidth="1.4"
            />
          )
        })}
        {viz.nodes.map((node) => {
          const label = String(node.label)
          const boxWidth = Math.max(36, label.length * 7.4 + 16)
          return (
            <g key={node.id}>
              <rect
                x={node.x - boxWidth / 2}
                y={node.y - 15}
                width={boxWidth}
                height={30}
                rx={9}
                fill={node.state === 'active' ? 'var(--accent-soft)' : 'var(--panel)'}
                stroke={node.state === 'active' ? 'var(--accent)' : 'var(--line)'}
              />
              <text
                x={node.x}
                y={node.y + 4}
                textAnchor="middle"
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
                fill={node.state === 'active' ? 'var(--accent)' : 'var(--fg)'}
              >
                {label}
              </text>
            </g>
          )
        })}
      </svg>
    )
  } else if (viz.type === 'table') {
    stageClass = 'w-full'
    stage = (
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr>
              {viz.head.map((heading, index) => (
                <th
                  key={index}
                  className="border-b border-line px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-dim"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {viz.rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="align-top">
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="border-b border-line px-3 py-2 text-ink last:text-dim"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  } else if (viz.type === 'flow') {
    stageClass = 'flex w-full flex-col items-stretch'
    stage = viz.nodes.map((node, index) => (
      <div key={node.id} className="flex flex-col items-stretch">
        <div
          className={cn(
            'rounded-lg border border-line bg-raise px-4 py-2.5 text-center text-sm',
            node.kind === 'start' && 'border-[var(--green)]',
            node.kind === 'end' && 'border-accent text-accent',
            node.kind === 'decision' && 'border-dashed border-[var(--warm)]'
          )}
        >
          {node.label}
        </div>
        {index < viz.nodes.length - 1 && (
          <div className="py-1 text-center text-dim" aria-hidden="true">
            ↓
          </div>
        )}
      </div>
    ))
  }

  return (
    <figure className="my-6 rounded-xl border border-line bg-panel p-4">
      <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.14em] text-dim">Diagram</p>
      <div className={stageClass}>{stage}</div>
      {viz.caption && (
        <figcaption className="mt-3 text-[12.5px] leading-relaxed text-dim">{viz.caption}</figcaption>
      )}
    </figure>
  )
}
