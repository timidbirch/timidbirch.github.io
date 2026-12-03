export const ESSAY_COLUMNS = [
  {
    id: 'market-cycles',
    name: '市场与周期',
    nameEn: 'Markets & Cycles',
    description: '金融市场、流动性、技术变革与制度变化。',
    descriptionEn: 'Financial markets, liquidity, technology shifts, and institutions.',
    period: '2026 —',
    order: 1,
  },
] as const

export type EssayColumnId = (typeof ESSAY_COLUMNS)[number]['id']

export function getEssayColumn(value: string) {
  return ESSAY_COLUMNS.find((column) => column.id === value) ?? ESSAY_COLUMNS[0]
}
