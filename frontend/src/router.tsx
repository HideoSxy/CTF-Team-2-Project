import { createBrowserRouter } from 'react-router'
import { Layout } from './components/Layout'
import { Landing } from './pages/Landing'
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Topics } from './pages/Topics'
import { Rating } from './pages/Rating'
import { Profile } from './pages/Profile'
import { Task } from './pages/Task'
import { Settings } from './pages/Settings'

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
    ],
  },
])
