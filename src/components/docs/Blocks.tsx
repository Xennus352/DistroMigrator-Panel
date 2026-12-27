import { Callout } from '../Callout'
import { CommandBlock } from '../CommandBlock'
import { RelatedLinks } from '../RelatedLinks'
import type { DocBlock } from '../../lib/docs'
import { slugify } from '../../lib/docs'
import { Inline } from './Inline'

export function DocBlocks({ blocks }: { blocks: DocBlock[] }) {
  return (
    <div className="doc-prose">
      {blocks.map((block, i) => {
        switch (block.kind) {
          case 'p':
            return (
              <p key={i}>
                <Inline text={block.text} />
              </p>
            )
          case 'h2':
            return (
              <h2 key={i} id={block.id ?? slugify(block.text)} className="scroll-mt-28">
                {block.text}
              </h2>
            )
          case 'h3':
            return (
              <h3 key={i} id={block.id ?? slugify(block.text)} className="scroll-mt-28">
                {block.text}
              </h3>
            )
          case 'ul':
            return (
              <ul key={i}>
                {block.items.map((item) => (
                  <li key={item}>
                    <Inline text={item} />
                  </li>
                ))}
              </ul>
            )
          case 'ol':
            return (
              <ol key={i}>
                {block.items.map((item) => (
                  <li key={item}>
                    <Inline text={item} />
                  </li>
                ))}
              </ol>
            )
          case 'code':
            return <CommandBlock key={i} label={block.label} lines={block.lines} notice={block.notice} prompt={block.prompt ?? true} className="my-6" />
          case 'callout':
            return (
              <Callout key={i} tone={block.tone} title={block.title} className="my-6">
                <Inline text={block.text} />
              </Callout>
            )
          case 'table':
            return (
              <div key={i} className="my-6">
                <div className="overflow-x-auto rounded-[var(--radius-md)] border-2 border-ink/20">
                  <table className="w-full min-w-[30rem] border-collapse text-left text-[0.9375rem]">
                    <thead className="bg-paper-2">
                      <tr>
                        {block.head.map((h) => (
                          <th key={h} scope="col" className="border-b-2 border-ink/20 px-4 py-2.5 font-bold text-ink">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, r) => (
                        <tr key={r} className="border-b border-ink/10 last:border-0">
                          {row.map((cell, c) => (
                            <td key={c} className={c === 0 ? 'px-4 py-2.5 font-semibold text-ink' : 'px-4 py-2.5 text-graphite'}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {block.caption && <p className="mt-2 text-[0.8125rem] text-graphite">{block.caption}</p>}
              </div>
            )
          case 'related':
            return <RelatedLinks key={i} items={block.items} className="my-6" />
          default:
            return null
        }
      })}
    </div>
  )
}
