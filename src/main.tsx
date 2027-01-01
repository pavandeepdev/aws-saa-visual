import '@fontsource-variable/outfit'
import '@fontsource-variable/inter'
import './styles.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import { startSync } from './engine/sync.ts'

startSync()
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
