import { CHEATSHEETS } from '@/lib/content'

export function Cheatsheets() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-8 pt-9 sm:px-6">
      <h1 className="text-[clamp(1.6rem,3.5vw,2.2rem)] font-extrabold tracking-[-0.02em] text-ink">
        Cheatsheets
      </h1>
      <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-dim">
        The tables worth having open while you solve something. Costs are average case unless
        stated otherwise.
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {CHEATSHEETS.map((sheet) => (
          <section key={sheet.title} className="overflow-hidden rounded-xl border border-line bg-panel">
            <div className="border-b border-line px-4 py-3">
              <h2 className="text-[14.5px] font-semibold text-ink">{sheet.title}</h2>
              <p className="mt-0.5 text-[12px] leading-relaxed text-dim">{sheet.blurb}</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[12.5px]">
                <thead>
                  <tr>
                    {sheet.head.map((heading) => (
                      <th
                        key={heading}
                        className="border-b border-line px-3 py-2 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-dim"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sheet.rows.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((cell, cellIndex) => (
                        <td
                          key={cellIndex}
                          className="border-b border-line px-3 py-1.5 align-top text-ink last:text-dim"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
