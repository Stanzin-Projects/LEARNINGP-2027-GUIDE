import { useState } from 'react'

const TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|\b(const|let|var|function|return|if|else|for|while|of|in|new|class|extends|this|super|try|catch|finally|throw|typeof|instanceof|do|switch|case|break|continue|yield|null|undefined|true|false|async|await|static|delete|void|implements|interface|type|import|from|export)\b|\b(\d[\d_]*(?:\.\d+)?)\b/g

function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function highlight(code: string) {
  const text = escapeHtml(code)
  let out = ''
  let last = 0
  let match: RegExpExecArray | null
  TOKEN_RE.lastIndex = 0

  while ((match = TOKEN_RE.exec(text)) !== null) {
    out += text.slice(last, match.index)
    if (match[1]) out += '<span class="tok-com">' + match[1] + '</span>'
    else if (match[2]) out += '<span class="tok-str">' + match[2] + '</span>'
    else if (match[3]) out += '<span class="tok-kw">' + match[3] + '</span>'
    else out += '<span class="tok-num">' + (match[4] ?? match[0]) + '</span>'
    last = match.index + match[0].length
  }
  out += text.slice(last)
  return out
}

export function CodeBlock({
  code,
  language = 'javascript',
}: {
  code: { lang?: string; text: string } | string
  language?: string
}) {
  const text = typeof code === 'string' ? code : code.text
  const lang = typeof code === 'string' ? language : code.lang ?? 'javascript'
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {
      /* clipboard can be blocked; the code is still selectable */
    }
  }

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-line bg-panel">
      <div className="flex items-center justify-between border-b border-line px-3.5 py-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-dim">{lang}</span>
        <button
          type="button"
          onClick={copy}
          className="rounded-md border border-line px-2 py-1 text-[11px] font-medium text-dim transition hover:bg-raise hover:text-ink"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-[13px] leading-[1.7]">
        <code
          className="font-mono"
          dangerouslySetInnerHTML={{ __html: highlight(text) }}
        />
      </pre>
    </div>
  )
}
