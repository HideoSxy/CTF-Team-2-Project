import type { Difficulty, HistoryItem, ProfileData, RatingData } from '../types/stats'

const top: [string, number][] = [
  ['darkmatter', 87], ['n0va', 81], ['root_kit', 76], ['cipher_fox', 72], ['byteWalker', 69],
  ['shadow_ops', 64], ['packet_rat', 58], ['h3×0r', 55], ['null_ptr', 51], ['zer0day', 47],
]

export const demoRating: RatingData = {
  top: top.map(([username, solved], i) => ({ rank: i + 1, username, solved })),
  me: { rank: 128, username: 'alexus', solved: 15 },
}

const h = (date: string, time: string, task: string, topic: string, difficulty: Difficulty): HistoryItem => ({
  date, time, task, topic, difficulty,
})

export const demoProfile: ProfileData = {
  username: 'alexus',
  memberSince: 'марта 2026',
  totalTasks: 87,
  solved: 15,
  byDifficulty: {
    Easy: { solved: 7, total: 30 },
    Medium: { solved: 6, total: 40 },
    Hard: { solved: 2, total: 17 },
  },
  theory: { read: 4, total: 10 },
  topics: { inProgress: 6, total: 10 },
  categories: [
    { name: 'Forensics', solved: 3, total: 12 }, { name: 'Web', solved: 5, total: 15 },
    { name: 'Cryptography', solved: 2, total: 10 }, { name: 'Reverse Engineering', solved: 1, total: 8 },
    { name: 'Networking', solved: 0, total: 7 }, { name: 'Misc', solved: 1, total: 6 },
    { name: 'OSINT', solved: 2, total: 8 }, { name: 'Pwn', solved: 0, total: 9 },
    { name: 'Steganography', solved: 1, total: 5 }, { name: 'Mobile', solved: 0, total: 7 },
  ],
  history: [
    h('15 ноя 2026', '21:42', 'Метаданные изображения', 'Forensics', 'Easy'),
    h('15 ноя 2026', '20:58', 'Скрытый файл', 'Forensics', 'Easy'),
    h('12 ноя 2026', '18:15', 'SQL-инъекция в логине', 'Web', 'Medium'),
    h('12 ноя 2026', '17:31', 'Cookie с сюрпризом', 'Web', 'Easy'),
    h('9 ноя 2026', '23:07', 'Цезарь и друзья', 'Cryptography', 'Easy'),
    h('7 ноя 2026', '19:24', 'Удалённый документ', 'Forensics', 'Easy'),
    h('5 ноя 2026', '22:10', 'Обход фильтра загрузки', 'Web', 'Hard'),
    h('3 ноя 2026', '16:46', 'Открытые источники', 'OSINT', 'Easy'),
    h('1 ноя 2026', '20:03', 'Фото из отпуска', 'OSINT', 'Medium'),
    h('29 окт 2026', '21:19', 'XOR-ключ', 'Cryptography', 'Medium'),
    h('27 окт 2026', '18:52', 'Фильтры и редиректы', 'Web', 'Medium'),
    h('24 окт 2026', '22:36', 'Спрятано на виду', 'Steganography', 'Medium'),
    h('22 окт 2026', '19:40', 'Простой crackme', 'Reverse Engineering', 'Hard'),
    h('20 окт 2026', '17:05', 'Головоломка с таймером', 'Misc', 'Easy'),
    h('18 окт 2026', '20:27', 'Админка без пароля', 'Web', 'Easy'),
  ],
}
