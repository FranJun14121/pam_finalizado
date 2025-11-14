// main.jsx - React entry point
import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

// Create React root and render the App component
createRoot(document.getElementById('root')).render(<App />)
