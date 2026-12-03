export const NOTE_COLUMNS = [
  {
    id: 'hk-master',
    name: '香港硕士',
    nameEn: "Hong Kong Master's",
    description: '记录在香港大学读商业分析硕士期间的课程、城市生活与思考。',
    descriptionEn: 'Notes from my MSc in Business Analytics at HKU — courses, city life, and observations.',
    period: '2026.09 — 2027.06',
    order: 1,
  },
] as const

export type NoteColumnId = (typeof NOTE_COLUMNS)[number]['id']

export function getNoteColumn(value: string) {
  return NOTE_COLUMNS.find((column) => column.id === value) ?? NOTE_COLUMNS[0]
}
