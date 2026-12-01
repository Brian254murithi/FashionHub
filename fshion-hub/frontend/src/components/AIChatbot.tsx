import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { aiChat } from '@/services/products'
import { Bot, X, Send } from 'lucide-react'

interface AIMessage {
  id: string
  text: string
  sender: 'user' | 'bot'
  timestamp: string
}

const QUICK_REPLIES = [
  'Show me caps',
  'New arrivals',
  'Delivery info',
  'Track my order',
  'Find sneakers',
  'T-Shirts under KES 4000',
]

export const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      id: '1',
      text: 'Hello! I\'m FSHION HUB AI. How can I help you today?',
      sender: 'bot',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)

  useEffect(() => {
    const scrollContainer = document.getElementById('ai-chat-messages')
    if (scrollContainer) {
      scrollContainer.scrollTop = scrollContainer.scrollHeight
    }
  }, [messages])

  const addBotMessage = (text: string) => {
    const message: AIMessage = {
      id: Date.now().toString(),
      text,
      sender: 'bot',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setMessages((prev) => [...prev, message])
  }

  const handleSend = async () => {
    if (!input.trim()) return
    const messageText = input
    const userMessage: AIMessage = {
      id: Date.now().toString(),
      text: messageText,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsTyping(true)

    try {
      const response = await aiChat(messageText)
      setIsTyping(false)
      addBotMessage(response.data.response)
    } catch {
      setIsTyping(false)
      addBotMessage('I am having trouble connecting right now. Please try again in a moment.')
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-black text-white rounded-full flex items-center justify-center shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:bg-orange-600 transition-all"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-20 right-6 w-80 h-[520px] max-h-[70vh] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-black p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">FSHION HUB AI</h3>
                  <p className="text-xs text-gray-400">Shopping assistant</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-gray-700 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>

            {/* Messages */}
            <div id="ai-chat-messages" className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl ${
                      msg.sender === 'user'
                        ? 'bg-orange-600 text-white rounded-tl-none'
                        : 'bg-white text-black border border-gray-200 rounded-tr-none shadow-sm'
                    }`}
                  >
                    <p className="text-sm">{msg.text}</p>
                    <span className="text-xs opacity-60 mt-1 block">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white p-3 rounded-2xl border border-gray-200 rounded-tr-none shadow-sm">
                    <div className="flex gap-1">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.1}s` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Replies */}
            <div className="p-3 border-t border-gray-100 bg-white">
              <p className="text-xs font-bold text-gray-500 uppercase mb-3">Quick questions</p>
              <div className="flex flex-wrap gap-2">
                {QUICK_REPLIES.map((reply, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      const userMessage: AIMessage = {
                        id: Date.now().toString(),
                        text: reply,
                        sender: 'user',
                        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                      }
                      setMessages((prev) => [...prev, userMessage])
                      setIsTyping(true)
                      aiChat(reply)
                        .then((res) => {
                          setIsTyping(false)
                          addBotMessage(res.data.response)
                        })
                        .catch(() => {
                          setIsTyping(false)
                          addBotMessage('Please try again in a moment.')
                        })
                    }}
                    className="text-xs bg-white border border-gray-200 text-gray-600 px-3 py-1.5 rounded-full hover:bg-black hover:text-white transition-colors"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="p-3 border-t border-gray-100 bg-white">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask me about products..."
                  className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-sm"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className="bg-black text-white px-4 py-2.5 rounded-xl hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:pointer-events-none"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unread indicator */}
      {!isOpen && messages.length > 1 && (
        <motion.div
          animate={{ opacity: [0, 1, 0], scale: [0.8, 1, 0.8] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute top-2 right-2 w-2 h-2 bg-orange-500 rounded-full"
        />
      )}
    </div>
  )
}
