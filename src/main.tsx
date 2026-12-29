import { createRoot } from 'react-dom/client'
import './styles/base.css'
import './styles/ui.css'
import './styles/screens.css'
import './world/world.css'
import './world/biscuit.css'
import { App } from './App.tsx'

createRoot(document.getElementById('root')!).render(<App />)
