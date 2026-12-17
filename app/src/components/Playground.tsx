import { useState } from 'react'
import { Play, RotateCcw } from 'lucide-react'

import { cn } from '@/lib/utils'

const DEFAULT_CODE = `// Try your own code here.
function sum(nums) {
  return nums.reduce((total, n) => total + n, 0)
}

console.log(sum([1, 2, 3, 4]))
`

function formatValue(value: unknown): string {
  if (typeof value === 'string') return value
  if (typeof value === 'undefined') return 'undefined'
  if (typeof value === 'function') return '[Function]'
  if (typeof value === 'number' || typeof value === 'boolean' || value === null) return String(value)
  try {
    return JSON.stringify(value, null, 2) ?? String(value)
  } catch {
    return String(value)
  }
}

type OutputLine = { text: string; kind: 'log' | 'error' | 'info' }

export function Playground({ starter }: { starter?: string }) {
  const startCode = starter ?? DEFAULT_CODE
  const [code, setCode] = useState(startCode)
  const [output, setOutput] = useState<OutputLine[] | null>(null)

  const run = () => {
    const lines: OutputLine[] = []
    const write = (kind: OutputLine['kind'], values: unknown[]) => {
      lines.push({ text: values.map(formatValue).join(' '), kind })
    }
    const fakeConsole = {
      log: (...values: unknown[]) => write('log', values),
      info: (...values: unknown[]) => write('info', values),
      warn: (...values: unknown[]) => write('info', values),
      error: (...values: unknown[]) => write('error', values),
      table: (...values: unknown[]) => write('log', values),
    }
    try {
      // Run the user's own code in this page, with a fake console.
      const fn = new Function('console', code)
      const result = fn(fakeConsole)
      if (result !== undefined) lines.push({ text: `← ${formatValue(result)}`, kind: 'info' })
    } catch (error) {
      lines.push({
        text: error instanceof Error ? `${error.name}: ${error.message}` : formatValue(error),
        kind: 'error',
      })
    }
    setOutput(lines.length ? lines : [{ text: '(no output)', kind: 'info' }])
  }

  return (
    <section className="mt-6 overflow-hidden rounded-xl border border-line bg-panel">
      <div className="flex items-center justify-between gap-2 border-b border-line px-3.5 py-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-dim">
          Try it yourself · runs in your browser
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setCode(startCode)
              setOutput(null)
            }}
            className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1 text-[11px] font-medium text-dim transition hover:bg-raise hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            onClick={run}
            className="inline-flex items-center gap-1 rounded-md bg-accent px-2.5 py-1 text-[11px] font-semibold text-white transition hover:opacity-90"
          >
            <Play className="h-3 w-3" aria-hidden="true" />
            Run
          </button>
        </div>
      </div>
      <textarea
        value={code}
        onChange={(event) => setCode(event.target.value)}
        onKeyDown={(event) => {
          if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
            event.preventDefault()
            run()
          }
        }}
        spellCheck={false}
        aria-label="JavaScript playground code"
        rows={Math.min(18, Math.max(6, code.split('\n').length + 1))}
        className="block w-full resize-y bg-canvas p-4 font-mono text-[13px] leading-[1.7] text-ink outline-none"
      />
      {output && (
        <div className="border-t border-line bg-canvas px-4 py-3">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-dim">Output</p>
          <pre className="mt-1.5 overflow-x-auto font-mono text-[12.5px] leading-[1.7]">
            {output.map((line, index) => (
              <div
                key={index}
                className={cn(
                  'whitespace-pre-wrap',
                  line.kind === 'error' && 'text-[var(--red)]',
                  line.kind === 'info' && 'text-dim',
                  line.kind === 'log' && 'text-ink'
                )}
              >
                {line.text}
              </div>
            ))}
          </pre>
        </div>
      )}
      <p className="border-t border-line px-3.5 py-2 text-[11px] text-dim">
        Press Ctrl + Enter to run. Nothing leaves this page.
      </p>
    </section>
  )
}
