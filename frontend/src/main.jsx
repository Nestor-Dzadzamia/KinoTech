import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import ChatBot from './components/chatbot.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ChatBot/>
  </StrictMode>,
)
