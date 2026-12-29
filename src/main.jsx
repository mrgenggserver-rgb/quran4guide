import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { startAutoReload } from './utils/autoReload.js'
import './styles.css'

startAutoReload()

createRoot(document.getElementById('root')).render(
  <React.StrictMode><App /></React.StrictMode>
)

