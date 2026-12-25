import { createRoot } from 'react-dom/client'
import App from './App'
import { load } from './lib/store'
import './styles.css'
void load()
createRoot(document.getElementById('root')!).render(<App />)
if ('serviceWorker' in navigator && import.meta.env.PROD) void navigator.serviceWorker.register('./sw.js')
