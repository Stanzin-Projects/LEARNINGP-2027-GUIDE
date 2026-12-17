export function Prose({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/)

  return (
    <div className="prose-body">
      {blocks.map((block, index) => {
        const trimmed = block.trim()
        if (!trimmed) return null

        if (trimmed.startsWith('- ')) {
          const items = trimmed.split('\n').map((line) => line.replace(/^-\s*/, ''))
          return (
            <ul key={index}>
              {items.map((item, itemIndex) => (
                <li
                  key={itemIndex}
                  dangerouslySetInnerHTML={{ __html: item.replace(/\n/g, ' ') }}
                />
              ))}
            </ul>
          )
        }

        return (
          <p
            key={index}
            dangerouslySetInnerHTML={{ __html: trimmed.replace(/\n/g, ' ') }}
          />
        )
      })}
    </div>
  )
}
