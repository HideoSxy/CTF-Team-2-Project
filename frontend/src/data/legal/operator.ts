/**
 * Реквизиты Оператора персональных данных. Подставляются во все юридические документы.
 * Пока поле пустое, в тексте документа на его месте выводится заметная пометка [УКАЗАТЬ: ...].
 * Заполните поля – пометки исчезнут сами.
 */
export const OPERATOR = {
  /** Наименование юридического лица или ФИО физического лица, являющегося Оператором */
  name: '',
  /** Адрес Оператора (юридический адрес или адрес места нахождения) */
  address: '',
  /** ИНН и ОГРН (для юридического лица), например «ИНН 7700000000, ОГРН 1000000000000». Можно оставить пустым */
  registration: '',
  /** Электронная почта для обращений субъектов персональных данных */
  email: '',
  /** Лицо, ответственное за организацию обработки персональных данных (ФИО, должность) */
  responsible: '',
}

const or = (value: string, hint: string) => value.trim() || `[${hint}]`

export const OPERATOR_NAME = or(OPERATOR.name, 'наименование или ФИО Оператора')
export const OPERATOR_ADDRESS = or(OPERATOR.address, 'адрес Оператора')
export const OPERATOR_EMAIL = or(OPERATOR.email, 'e-mail для обращений')
export const OPERATOR_RESPONSIBLE = or(OPERATOR.responsible, 'ответственный за организацию обработки ПДн')

/** «Наименование, ИНН/ОГРН, адрес» одной строкой. */
export const OPERATOR_FULL = [OPERATOR_NAME, OPERATOR.registration.trim(), `адрес: ${OPERATOR_ADDRESS}`]
  .filter(Boolean)
  .join(', ')
