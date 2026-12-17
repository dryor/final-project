import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from './App'
import { StoreProvider } from './state/store'

const root = document.getElementById('root')
if (!root) throw new Error('Falta #root en index.html')

createRoot(root).render(
  <StrictMode>
    {/* Con transiciones, react-router aplaza la URL y la búsqueda (input controlado por la URL) pierde teclas: https://reactrouter.com/api/declarative-routers/BrowserRouter */}
    <BrowserRouter useTransitions={false}>
      <StoreProvider>
        <App />
      </StoreProvider>
    </BrowserRouter>
  </StrictMode>,
)
