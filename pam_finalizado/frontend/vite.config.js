// vite.config.js - Vite configurações para React
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Exporta Vite configurações
export default defineConfig({
  plugins: [react()] // Habilita JSX e atualização rápida (Fast Refresh) para React
})
