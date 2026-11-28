import termsMarkdown from './content/terms.md?raw'

type TextBlock = { type: 'paragraph' | 'unordered' | 'ordered'; lines: string[] }
type TermArticle = { title: string; blocks: TextBlock[] }
type TermChapter = { title: string; id: string; articles: TermArticle[] }

function parseTerms(source: string) {
  const chapters: TermChapter[] = []
  let title = ''
  let subtitle = ''
  const metadata: string[] = []
  let chapter: TermChapter | undefined
  let article: TermArticle | undefined
  let paragraph: string[] = []
  let list: TextBlock | undefined

  const flushBlock = () => {
    if (paragraph.length) {
      const block = { type: 'paragraph' as const, lines: paragraph }
      if (article) article.blocks.push(block)
      else metadata.push(paragraph.join(' '))
      paragraph = []
    }
    if (list) {
      article?.blocks.push(list)
      list = undefined
    }
  }

  for (const raw of source.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line === '---') { flushBlock(); continue }
    if (line.startsWith('# ')) { flushBlock(); title = line.slice(2); continue }
    if (line.startsWith('## ')) {
      flushBlock()
      const heading = line.slice(3)
      if (heading.startsWith('CAPÍTULO')) {
        chapter = { title: heading, id: `termos-capitulo-${chapters.length + 1}`, articles: [] }
        chapters.push(chapter)
        article = undefined
      } else subtitle = heading
      continue
    }
    if (line.startsWith('### ')) {
      flushBlock()
      if (chapter) {
        article = { title: line.slice(4), blocks: [] }
        chapter.articles.push(article)
      }
      continue
    }
    const unordered = /^[-*]\s+/.test(line)
    const ordered = /^\d+[.)]\s+/.test(line)
    if (unordered || ordered) {
      if (paragraph.length) flushBlock()
      const type = unordered ? 'unordered' : 'ordered'
      if (!list || list.type !== type) { flushBlock(); list = { type, lines: [] } }
      list.lines.push(line.replace(unordered ? /^[-*]\s+/ : /^\d+[.)]\s+/, ''))
      continue
    }
    if (list) flushBlock()
    paragraph.push(line)
  }
  flushBlock()
  return { title, subtitle, metadata, chapters }
}

const content = parseTerms(termsMarkdown)

function InlineText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s]+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|\+?\d[\d\s-]{7,}\d)/gi)
  return <>{parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>
    if (/^https?:\/\//i.test(part)) return <a href={part} key={index} target="_blank" rel="noreferrer">{part}</a>
    if (/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(part)) return <a href={`mailto:${part}`} key={index}>{part}</a>
    if (/^\+?\d[\d\s-]{7,}\d$/.test(part)) return <a href={`tel:${part.replace(/[^+\d]/g, '')}`} key={index}>{part}</a>
    return <span key={index}>{part}</span>
  })}</>
}

function TermsBlock({ block }: { block: TextBlock }) {
  if (block.type === 'unordered') return <ul>{block.lines.map((line, i) => <li key={i}><InlineText text={replaceContactPlaceholder(line)}/></li>)}</ul>
  if (block.type === 'ordered') return <ol>{block.lines.map((line, i) => <li key={i}><InlineText text={replaceContactPlaceholder(line)}/></li>)}</ol>
  return <p><InlineText text={replaceContactPlaceholder(block.lines.join(' '))}/></p>
}

function replaceContactPlaceholder(text: string) {
  return text.replace(/\[INSERIR[^\]]*\]/g, '[informação não indicada]')
}

export default function TermsPage() {
  return <div className="page-wrap terms-page"><div className="container">
    <header className="terms-header"><span className="section-kicker">INFORMAÇÃO LEGAL</span><h1>{content.title}</h1><h2>{content.subtitle}</h2><div className="terms-meta">{content.metadata.map(line => <p key={line}><InlineText text={replaceContactPlaceholder(line)}/></p>)}</div><p className="terms-intro">Este documento descreve as condições de utilização da plataforma Aprenda a Codar. Consulta os capítulos relevantes abaixo.</p></header>
    <div className="terms-layout"><nav className="terms-toc" aria-label="Índice dos termos"><strong>Neste documento</strong>{content.chapters.map(chapter => <a key={chapter.id} href={`#${chapter.id}`}>{chapter.title.replace(/^CAPÍTULO\s+[IVXLCDM]+\s+—\s+/, '')}</a>)}</nav><main className="terms-content">{content.chapters.map(chapter => <section className="terms-chapter" id={chapter.id} key={chapter.id}><h2>{chapter.title}</h2>{chapter.articles.map(entry => <article className="terms-article" key={entry.title}><h3>{entry.title}</h3>{entry.blocks.map((block, blockIndex) => <TermsBlock block={block} key={blockIndex}/>)}</article>)}</section>)}</main></div>
  </div></div>
}
