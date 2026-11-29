# CTF Workbench – фронтенд

Платформа с CTF-заданиями и обучающими материалами.

Репозиторий: https://github.com/HideoSxy/CTF-Team-2-Project
Макеты (тёмная и светлая тема): https://www.figma.com/design/7D9QJfJn75pBXNTn4zZlYH/CTF-Workbench?node-id=0-1&t=KSbwApGian0Wdm6G-1

## Как запустить сайт локально

1. Установить **Node.js 22 LTS** (https://nodejs.org) и **Git** (https://git-scm.com).
   Проверить в терминале: `node -v` должен показать `v22.x.x`, `git --version` – любую версию.
2. Скачать проект:
   ```bash
   git clone https://github.com/HideoSxy/CTF-Team-2-Project.git
   cd CTF-Team-2-Project
   ```
3. Установить зависимости:
   ```bash
   npm install
   ```
4. Запустить сайт:
   ```bash
   npm run dev
   ```
   В терминале появится адрес, обычно http://localhost:5173 – открыть его в браузере.
   Остановить сайт: `Ctrl+C` в терминале.

Потом достаточно `npm run dev`. После каждого `git pull` нужно выполнить `npm install`, если изменился `package.json`.

Если что-то не работает:
- `npm install` завершился ошибкой: проверить версию Node (`node -v`), удалить папку `node_modules` и повторить.

Папки `node_modules` и `dist` в репозиторий не попадают (они в `.gitignore`).

## Команды

```bash
npm run dev        # dev-сервер Vite
npm run build      # проверка типов + production-сборка в dist/
npm run preview    # посмотреть собранную версию
npm run typecheck  # только проверка TypeScript
```

Перед коммитом `npm run build` должен проходить без ошибок.

## Стек frontend

| Назначение | Пакет |
| --- | --- |
| Интерфейс | React 19.2, react-dom 19.2 |
| Сборка и dev-сервер | Vite 8 |
| Типизация | TypeScript 6.0 (strict) |
| Страницы и маршруты | react-router 7 |
| Запросы к бэкенду | встроенный `fetch` |
| Стили | tailwindcss 4 + @tailwindcss/vite |
| Формы | react-hook-form 7 |
| Код в заданиях | rehype-highlight (ставится вместе со страницей задания) |

Правило: другие пакеты не добавляются без согласования с владельцем проекта и описания, зачем они нужны.
Исключение, уже согласованное по необходимости: `@types/react` и `@types/react-dom` (только типы, в сборку не попадают).

## Структура

```
index.html                 точка входа HTML (в нём скрипт выбора темы до отрисовки)
vite.config.ts             конфигурация Vite (плагин Tailwind)
tsconfig.json              настройки TypeScript
src/
  main.tsx, router.tsx     вход приложения и все маршруты
  index.css                Tailwind и цвета обеих тем (CSS-переменные)
  components/              общие компоненты: Layout, Header, Footer, ThemeToggle, Icon
  hooks/                   useTheme, usePrefersReducedMotion
  data/                    демо-данные и списки (topics, creators)
  pages/                   страницы, по папке на страницу
    Landing/               главная: Hero, HeroDecor, TerminalWindow, WhatIsCtf, FirstFlag, Creators
```

Готова главная страница. Ссылки в шапке уже ведут на `/login` и `/register`. Пока этих страниц нет, по ним открывается
стандартная страница ошибки router (404).

## Как добавить страницу

Пример: страница входа.

**1. Создать папку и компонент** `src/pages/Login/index.tsx`. Страница – именованный экспорт без `default`:

```tsx
export function Login() {
  return (
    <div className="mx-auto w-full max-w-[1040px] px-6 py-14">
      <h1 className="text-4xl font-bold text-fg">Вход</h1>
      {/* содержимое страницы */}
    </div>
  )
}
```

Если страница большая, разбить её на секции в той же папке (`pages/Login/LoginForm.tsx` и т. д.), как сделано в `pages/Landing/`.

**2. Подключить маршрут** в `src/router.tsx`, внутри `children`:

```tsx
import { Login } from './pages/Login'

{ path: 'login', element: <Login /> },
```

Вложенные маршруты (например, тема и задание внутри темы) описываются через `children` и `<Outlet />`:

```tsx
{
  path: 'topics',
  element: <TopicsLayout />,            // внутри <Outlet />
  children: [
    { index: true, element: <Topics /> },
    { path: ':topicId', element: <Topic /> },
    { path: ':topicId/tasks/:taskId', element: <Task /> },
  ],
},
```

**3. Ссылки** делаются через `Link` из `react-router`, не через `<a href>`:

```tsx
import { Link } from 'react-router'
<Link to="/register">Регистрация</Link>
```

### Страницы по макету

| Маршрут | Страница |
| --- | --- |
| `/login` | Вход: «ник или email» и пароль |
| `/register` | Регистрация: ник, email, пароль, повторите пароль |
| `/topics` | Список тем |
| `/topics/:topicId` | Тема: теория и задания, сгруппированные по подтемам |
| `/topics/:topicId/tasks/:taskId` | Задание: описание, файлы, подсказки, поле `flag{...}` |
| `/rating` | Рейтинг: топ-10 и место текущего пользователя |
| `/profile` | Профиль: статистика и история решений |
| `/settings` | Настройки аккаунта |

Страницы после входа используют другую шапку (меню «Главная / Темы / Рейтинг» и меню пользователя). Для них нужен
отдельный вариант `Header` и отдельный layout-маршрут, текущая шапка гостевая.

## Что должна включать каждая страница

**Оформление**
- Использовать только цветовые токены из `index.css`: `bg-surface`, `bg-inset`, `text-fg`, `text-soft`, `text-muted`,
  `border-line`, `border-field`, `bg-accent`, `text-accent-ink`, `text-danger`. Цвета в hex не писать: так страница
  автоматически работает в обеих темах. Исключение – окно терминала, оно тёмное в любой теме.
- Страница обязательно проверяется в тёмной и светлой теме (кнопка в шапке).
- Размер текста не меньше 16px (`text-base`). Мелкий текст в макете не используется.
- Контент в контейнере `mx-auto w-full max-w-[1040px] px-6`, как на главной.
- Вёрстка **desktop-first**: базовые классы описывают десктопный вид (макеты рассчитаны на 1920×1080), а для узких
  экранов добавляются варианты `max-*`: `max-2xl:` (меньше 1536px), `max-lg:` (меньше 1024px), `max-md:` (меньше 768px),
  `max-sm:` (меньше 640px). Варианты `sm:`, `md:`, `lg:` без `max-` не используются.
  Пример: `text-[38px] max-lg:text-4xl max-sm:text-3xl`.
- Длинное тире «—» в текстах не используется, вместо него среднее «–».
- Иконки только через `components/Icon`. Новая иконка – это путь 24×24 в объекте `PATHS`. Библиотеки иконок не подключаются.

**Формы (react-hook-form)**
- Правила валидации и тексты ошибок задаются в `register(...)`, форма с `noValidate`, отправка через `handleSubmit`.
- У каждого поля есть `<label>` (допустим `sr-only`), у невалидного – `aria-invalid`, сообщение об ошибке в области `role="status"`.
- У полей пароля кнопка «показать пароль»: кнопка `type="button"` с иконкой глаза переключает `type` поля между
  `password` и `text`, `aria-label` и `aria-pressed` отражают состояние.
- В регистрации «повторите пароль» проверяется через `validate: (v) => v === getValues('password') || 'Пароли не совпадают'`.

```tsx
const { register, handleSubmit, formState: { errors } } = useForm<{ login: string; password: string }>()

<form onSubmit={handleSubmit(onSubmit)} noValidate>
  <label htmlFor="login">Ник или email</label>
  <input id="login" aria-invalid={errors.login ? true : undefined}
         {...register('login', { required: 'Введите ник или email' })} />
  {errors.login && <p role="status">{errors.login.message}</p>}
</form>
```

**Запросы к бэкенду**
- Только `fetch`. Функции запросов лежат в `src/api/`, по файлу на область:
 `auth.ts`, `tasks.ts` и т. д. Компоненты вызывают эти функции и не содержат `fetch` внутри.
- Каждая функция типизирована (параметры и результат), ошибки сервера обрабатываются и показываются пользователю.
- Пока бэкенда нет, функции возвращают демо-данные из `src/data/`, чтобы потом заменить только тело функции.

**Доступность**
- Кнопки – `<button>`, переходы – `Link`. Видимый фокус задан глобально, его не отключают.
- Сообщения об успехе и ошибке – в области с `role="status"`.

**Анимации**
- CSS-анимации при `prefers-reduced-motion` отключаются глобально; анимации на JS
  проверяют `usePrefersReducedMotion()` и в этом случае сразу показывают итоговое состояние.

**TypeScript**
- Режим `strict`, без `any`. Общие типы данных выносятся в `src/types/`.

**Страница задания**
- Для кода в описаниях используется `rehype-highlight`.

## Главная страница: что важно знать

- Тема переключается в шапке и сохраняется в `localStorage`. Начальное значение выставляет скрипт в `index.html` до
  отрисовки, поэтому нет вспышки неверной темы.
- Анимация терминала (набор команды) запускается один раз, когда окно показано целиком.
- Мини-задание «Твой первый флаг» проверяется на клиенте: правильный ответ `flag{your_f1rst_flag}`.
- Блок «Создатели» показывает поле `src/data/creators.ts`. Имена добавляются в этот массив.
- Шрифты Inter и Roboto Mono используются, если они установлены, иначе системные. Файлы шрифтов не подключены.