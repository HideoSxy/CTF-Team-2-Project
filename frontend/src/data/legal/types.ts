/**
 * Формат юридического документа.
 * Пункты нумеруются автоматически: раздел 1 → 1.1, 1.2 ...; подпункты → а), б), в) ...
 * В тексте допустимы ссылки: [текст](/путь) – внутренняя, [текст](https://...) – внешняя.
 */
export type Clause = string | { text: string; items: string[] }

export interface LegalSection {
  title: string
  clauses: Clause[]
}

export interface LegalDocument {
  title: string
  subtitle?: string
  updated: string
  /** Вводные абзацы без нумерации (до первого раздела). */
  intro?: string[]
  sections: LegalSection[]
}
