import { createBrowserRouter } from 'react-router'
import { Layout } from './components/Layout'
import { Landing } from './pages/Landing'
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Topics } from './pages/Topics'

/**
 * Все страницы подключаются здесь, внутри children корневого маршрута с Layout
 * (шапка и футер общие). Подробности – в README, раздел «Как добавить страницу».
 */
export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <Landing /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      { path: 'topics', element: <Topics /> },
      // сюда добавляются новые страницы: /login, /register, /topics, ...
    ],
  },
])
