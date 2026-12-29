import { BrowserRouter } from 'react-router-dom'
import AppRoutes from './routes/AppRoutes'
import ThemeDefault from './theme/ThemeDefault'

export default function App() {
  return (
    <BrowserRouter>
      <ThemeDefault />
      <AppRoutes />
    </BrowserRouter>
  )
}
