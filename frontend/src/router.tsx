import { createBrowserRouter } from 'react-router'
import { Layout } from './components/Layout'
import { Landing } from './pages/Landing'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { Topics } from './pages/Topics'
import { Rating } from './pages/Rating'
import { Profile } from './pages/Profile'
import { Task } from './pages/Task'
import { Settings } from './pages/Settings'
import { Contacts } from './pages/Contacts'
import { DisseminationConsent, PersonalDataConsent, Privacy, Terms } from './pages/Legal'

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <Landing /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      { path: 'topics', element: <Topics /> },
      { path: 'rating', element: <Rating /> },
      { path: 'profile', element: <Profile /> },
      { path: 'topics/:topicId/tasks/:taskId', element: <Task /> },
      { path: 'settings', element: <Settings /> },
      { path: 'contacts', element: <Contacts /> },
      { path: 'privacy', element: <Privacy /> },
      { path: 'personal-data-consent', element: <PersonalDataConsent /> },
      { path: 'dissemination-consent', element: <DisseminationConsent /> },
      { path: 'terms', element: <Terms /> },
      // сюда добавляются новые страницы: /login, /register, /topics, ...
    ],
  },
])
