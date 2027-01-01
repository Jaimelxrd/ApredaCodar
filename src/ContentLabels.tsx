import type { ContentLabel } from './types'

export const courseLabelOptions: Array<{ value: ContentLabel; text: string }> = [
  { value: 'NEW', text: 'Novo' },
  { value: 'PROMOTION', text: 'Em promoção' },
  { value: 'LAUNCH_PRICE', text: 'Preço de lançamento' },
  { value: 'FEATURED', text: 'Em destaque' },
  { value: 'BESTSELLER', text: 'Mais vendido' },
]

export const articleLabelOptions: Array<{ value: ContentLabel; text: string }> = [
  { value: 'NEW', text: 'Novo' },
  { value: 'FEATURED', text: 'Em destaque' },
  { value: 'GUIDE', text: 'Guia prático' },
  { value: 'TUTORIAL', text: 'Tutorial' },
  { value: 'TIPS', text: 'Dicas' },
]

const labelText = new Map([...courseLabelOptions, ...articleLabelOptions].map(option => [option.value, option.text]))

export function ContentLabelBadges({ labels }: { labels?: ContentLabel[] }) {
  if (!labels?.length) return null
  return <div className="content-labels" aria-label="Etiquetas">{labels.map(value => <span className={`content-label content-label-${value.toLowerCase().replaceAll('_', '-')}`} key={value}>{labelText.get(value) || value}</span>)}</div>
}

export function ContentLabelSelector({ kind, labels, onChange }: { kind: 'course' | 'article'; labels: ContentLabel[]; onChange: (labels: ContentLabel[]) => void }) {
  const options = kind === 'course' ? courseLabelOptions : articleLabelOptions
  return <fieldset className="content-label-selector"><legend>Etiquetas <small>Selecione as que se aplicam</small></legend><div className="content-label-options">{options.map(option => {
    const selected = labels.includes(option.value)
    return <label className={selected ? 'content-label-option is-selected' : 'content-label-option'} key={option.value}><input type="checkbox" checked={selected} onChange={() => onChange(selected ? labels.filter(label => label !== option.value) : [...labels, option.value])}/><span>{option.text}</span></label>
  })}</div></fieldset>
}
