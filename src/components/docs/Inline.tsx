import { Fragment, type ReactNode } from 'react'
import { Link } from 'react-router'

/*
  Documentation prose is written as plain strings with two inline forms:
  [label](href) for links and `code` for inline code. No HTML is interpreted.
*/
const TOKEN = /\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`/g

export function Inline({ text }: { text: string }) {
  const nodes: ReactNode[] = []
  let last = 0
  let match: RegExpExecArray | null
  TOKEN.lastIndex = 0
  let key = 0
  while ((match = TOKEN.exec(text)) !== null) {
    if (match.index > last) nodes.push(<Fragment key={key++}>{text.slice(last, match.index)}</Fragment>)
    if (match[1] && match[2]) {
      const label = match[1]
      const href = match[2]
      if (href.startsWith('/downloads/files/')) {
        nodes.push(<a key={key++} href={href} download>{label}</a>)
      } else if (href.startsWith('/')) {
        nodes.push(
          <Link key={key++} to={href}>
            {label}
          </Link>,
        )
      } else {
        nodes.push(
          <a key={key++} href={href} target="_blank" rel="noreferrer">
            {label}
          </a>,
        )
      }
    } else if (match[3]) {
      nodes.push(<code key={key++}>{match[3]}</code>)
    }
    last = match.index + match[0].length
  }
  if (last < text.length) nodes.push(<Fragment key={key++}>{text.slice(last)}</Fragment>)
  return <>{nodes}</>
}
