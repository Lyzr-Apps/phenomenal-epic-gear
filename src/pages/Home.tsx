import { useState, useEffect, useRef } from 'react'
import { Send, X, MessageCircle, Minimize2, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { callAIAgent } from '@/utils/aiAgent'

// Types
interface ChatMessage {
  id: string
  type: 'user' | 'agent'
  content: string
  timestamp: Date
  isLoading?: boolean
}

interface AgentResponse {
  status: 'success' | 'error'
  result: {
    response: string
    action_taken?: string
    data?: Record<string, unknown>
    suggestions?: string[]
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

// Color constants
const COLORS = {
  primary: '#2563EB',
  primaryLight: '#3B82F6',
  secondary: '#9333EA',
  userBg: '#2563EB',
  agentBg: '#F3F4F6',
  textDark: '#1F2937',
  textLight: '#6B7280',
  borderLight: '#E5E7EB',
  white: '#FFFFFF',
}

// Agent ID
const AGENT_ID = '695e5c81e02ec0b2d8e56b72'

// TypingIndicator Component
function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-3 py-2">
      <div className="flex gap-1">
        <div
          className="h-2 w-2 rounded-full bg-gray-400 animate-bounce"
          style={{ animationDelay: '0ms' }}
        ></div>
        <div
          className="h-2 w-2 rounded-full bg-gray-400 animate-bounce"
          style={{ animationDelay: '150ms' }}
        ></div>
        <div
          className="h-2 w-2 rounded-full bg-gray-400 animate-bounce"
          style={{ animationDelay: '300ms' }}
        ></div>
      </div>
    </div>
  )
}

// UserMessage Component
function UserMessage({ content, timestamp }: { content: string; timestamp: Date }) {
  return (
    <div className="flex justify-end mb-3">
      <div
        className="max-w-xs lg:max-w-md rounded-lg px-4 py-2 text-white shadow-sm"
        style={{ backgroundColor: COLORS.userBg }}
      >
        <p className="text-sm">{content}</p>
        <p className="text-xs opacity-70 mt-1">
          {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  )
}

// AgentMessage Component
function AgentMessage({
  content,
  timestamp,
  suggestions = [],
}: {
  content: string
  timestamp: Date
  suggestions?: string[]
}) {
  return (
    <div className="flex justify-start mb-3">
      <div className="max-w-xs lg:max-w-md">
        <div
          className="rounded-lg px-4 py-2 shadow-sm"
          style={{ backgroundColor: COLORS.agentBg }}
        >
          <div className="flex items-start gap-3">
            <div
              className="flex items-center justify-center w-8 h-8 rounded-full flex-shrink-0 text-white text-xs font-bold"
              style={{ backgroundColor: COLORS.secondary }}
            >
              AI
            </div>
            <div className="flex-1">
              <p className="text-sm" style={{ color: COLORS.textDark }}>
                {content}
              </p>
              <p className="text-xs opacity-60 mt-1" style={{ color: COLORS.textLight }}>
                {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        </div>
        {suggestions && suggestions.length > 0 && (
          <div className="mt-2 space-y-1">
            {suggestions.map((suggestion, idx) => (
              <div
                key={idx}
                className="text-xs px-3 py-1 rounded border"
                style={{
                  borderColor: COLORS.borderLight,
                  color: COLORS.textLight,
                }}
              >
                {suggestion}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// WelcomeCard Component
function WelcomeCard() {
  return (
    <div
      className="rounded-lg p-4 text-center mb-4"
      style={{ backgroundColor: COLORS.agentBg }}
    >
      <div
        className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center text-white"
        style={{ backgroundColor: COLORS.secondary }}
      >
        <MessageCircle size={24} />
      </div>
      <h3
        className="font-semibold mb-2"
        style={{ color: COLORS.textDark }}
      >
        Welcome to Support
      </h3>
      <p
        className="text-sm mb-3"
        style={{ color: COLORS.textLight }}
      >
        Hi! I'm your AI support assistant. Ask me anything about our services and I'll help you find the answers you need.
      </p>
      <div className="flex gap-2 flex-wrap">
        <span
          className="text-xs px-2 py-1 rounded"
          style={{ backgroundColor: COLORS.white, color: COLORS.primary, border: `1px solid ${COLORS.borderLight}` }}
        >
          How can I help?
        </span>
        <span
          className="text-xs px-2 py-1 rounded"
          style={{ backgroundColor: COLORS.white, color: COLORS.primary, border: `1px solid ${COLORS.borderLight}` }}
        >
          Getting started
        </span>
      </div>
    </div>
  )
}

// MessageThread Component
function MessageThread({ messages }: { messages: ChatMessage[] }) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      setTimeout(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
      }, 100)
    }
  }, [messages])

  return (
    <ScrollArea className="flex-1 pr-4">
      <div className="space-y-1 p-4">
        {messages.length === 0 && <WelcomeCard />}
        {messages.map((msg) => (
          <div key={msg.id}>
            {msg.type === 'user' ? (
              <UserMessage content={msg.content} timestamp={msg.timestamp} />
            ) : msg.isLoading ? (
              <div className="flex justify-start mb-3">
                <div
                  className="rounded-lg px-4 py-2 shadow-sm"
                  style={{ backgroundColor: COLORS.agentBg }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex items-center justify-center w-8 h-8 rounded-full flex-shrink-0 text-white text-xs font-bold"
                      style={{ backgroundColor: COLORS.secondary }}
                    >
                      AI
                    </div>
                    <TypingIndicator />
                  </div>
                </div>
              </div>
            ) : (
              <AgentMessage
                content={msg.content}
                timestamp={msg.timestamp}
              />
            )}
          </div>
        ))}
        <div ref={scrollRef} />
      </div>
    </ScrollArea>
  )
}

// MessageInput Component
function MessageInput({
  onSend,
  disabled,
}: {
  onSend: (message: string) => void
  disabled: boolean
}) {
  const [input, setInput] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSend = () => {
    if (input.trim()) {
      onSend(input.trim())
      setInput('')
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    } else if (e.key === 'Enter' && e.shiftKey) {
      // Allow shift+enter for new line
      const target = e.currentTarget
      setTimeout(() => {
        target.style.height = 'auto'
        target.style.height = Math.min(target.scrollHeight, 120) + 'px'
      }, 0)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
  }

  return (
    <div className="p-4 border-t" style={{ borderColor: COLORS.borderLight }}>
      <div className="flex gap-2">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Type your message..."
          disabled={disabled}
          className="flex-1 px-3 py-2 rounded-lg border text-sm resize-none focus:outline-none focus:ring-2"
          style={{
            borderColor: COLORS.borderLight,
            color: COLORS.textDark,
            minHeight: '40px',
            maxHeight: '120px',
          }}
          rows={1}
        />
        <Button
          onClick={handleSend}
          disabled={disabled || !input.trim()}
          className="text-white rounded-lg h-10 w-10 p-0 flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: disabled || !input.trim() ? '#D1D5DB' : COLORS.primary }}
        >
          <Send size={18} />
        </Button>
      </div>
    </div>
  )
}

// ChatPanel Component
function ChatPanel({
  isOpen,
  onClose,
  onMinimize,
}: {
  isOpen: boolean
  onClose: () => void
  onMinimize: () => void
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const handleSendMessage = async (userMessage: string) => {
    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substring(7),
      type: 'user',
      content: userMessage,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMsg])
    setIsLoading(true)

    // Add loading indicator
    const loadingMsg: ChatMessage = {
      id: 'loading',
      type: 'agent',
      content: '',
      timestamp: new Date(),
      isLoading: true,
    }
    setMessages((prev) => [...prev, loadingMsg])

    try {
      const result = await callAIAgent(userMessage, AGENT_ID)

      // Remove loading indicator
      setMessages((prev) => prev.filter((msg) => msg.id !== 'loading'))

      if (result.success && result.response) {
        const agentResponse = result.response as AgentResponse
        if (agentResponse.status === 'success') {
          const agentMsg: ChatMessage = {
            id: Math.random().toString(36).substring(7),
            type: 'agent',
            content: agentResponse.result.response,
            timestamp: new Date(),
          }
          setMessages((prev) => [...prev, agentMsg])
        }
      } else {
        const errorMsg: ChatMessage = {
          id: Math.random().toString(36).substring(7),
          type: 'agent',
          content: result.error || 'Sorry, I encountered an error. Please try again.',
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, errorMsg])
      }
    } catch (error) {
      // Remove loading indicator
      setMessages((prev) => prev.filter((msg) => msg.id !== 'loading'))

      const errorMsg: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        type: 'agent',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMsg])
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed bottom-24 right-6 w-96 h-96 rounded-lg shadow-2xl flex flex-col overflow-hidden bg-white"
      style={{ maxHeight: '600px', minHeight: '400px' }}
    >
      {/* Header */}
      <div
        className="p-4 text-white flex items-center justify-between"
        style={{
          background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.secondary} 100%)`,
        }}
      >
        <div>
          <h2 className="font-semibold text-base">Support Chat</h2>
          <p className="text-xs opacity-90">We usually reply within minutes</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onMinimize}
            className="p-1 hover:opacity-80 transition-opacity"
            aria-label="Minimize"
          >
            <Minimize2 size={18} />
          </button>
          <button
            onClick={onClose}
            className="p-1 hover:opacity-80 transition-opacity"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <MessageThread messages={messages} />

      {/* Input */}
      <MessageInput onSend={handleSendMessage} disabled={isLoading} />

      {/* Footer Branding */}
      <div
        className="px-4 py-2 text-center text-xs"
        style={{ color: COLORS.textLight, borderTop: `1px solid ${COLORS.borderLight}` }}
      >
        Powered by AI Support
      </div>
    </div>
  )
}

// ChatLauncher Component
function ChatLauncher({
  isOpen,
  onClick,
  unreadCount,
}: {
  isOpen: boolean
  onClick: () => void
  unreadCount: number
}) {
  return (
    <button
      onClick={onClick}
      className={`
        fixed bottom-6 right-6 rounded-full p-4 text-white shadow-lg
        hover:shadow-xl transition-all duration-200 transform
        ${isOpen ? 'scale-0' : 'scale-100'}
        focus:outline-none focus:ring-2 focus:ring-offset-2
      `}
      style={{
        backgroundColor: COLORS.primary,
        focusRingColor: COLORS.primary,
      }}
      aria-label="Open chat"
    >
      <div className="relative">
        <MessageCircle size={24} />
        {unreadCount > 0 && (
          <div
            className="absolute -top-2 -right-2 w-5 h-5 rounded-full text-white text-xs font-bold flex items-center justify-center"
            style={{ backgroundColor: '#EF4444' }}
          >
            {unreadCount}
          </div>
        )}
        {!isOpen && (
          <div
            className="absolute bottom-0 right-0 w-3 h-3 rounded-full animate-pulse"
            style={{ backgroundColor: '#10B981' }}
          ></div>
        )}
      </div>
    </button>
  )
}

// ChatWidget Component
function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)

  const handleToggle = () => {
    setIsOpen(!isOpen)
  }

  const handleClose = () => {
    setIsOpen(false)
  }

  const handleMinimize = () => {
    setIsOpen(false)
  }

  return (
    <div>
      <ChatLauncher isOpen={isOpen} onClick={handleToggle} unreadCount={0} />
      <ChatPanel
        isOpen={isOpen}
        onClose={handleClose}
        onMinimize={handleMinimize}
      />
    </div>
  )
}

// Demo Page Component
function DemoPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">Customer Support</h1>
          <p className="text-gray-600 mt-2">
            Click the chat button in the bottom-right corner to get started
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Features Section */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              How Can We Help?
            </h2>
            <div className="space-y-4">
              <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-2">
                  24/7 Support
                </h3>
                <p className="text-gray-600">
                  Get instant answers to your questions anytime, anywhere
                </p>
              </div>
              <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-2">
                  Knowledge Base Integration
                </h3>
                <p className="text-gray-600">
                  Responses powered by our comprehensive website documentation
                </p>
              </div>
              <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-2">
                  Quick Responses
                </h3>
                <p className="text-gray-600">
                  Get answers within minutes from our AI support assistant
                </p>
              </div>
              <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-2">
                  Conversation History
                </h3>
                <p className="text-gray-600">
                  Your chat history is saved for continuity and reference
                </p>
              </div>
            </div>
          </section>

          {/* FAQ Section */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Common Questions
            </h2>
            <div className="space-y-4">
              <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-2">
                  How do I get started?
                </h3>
                <p className="text-gray-600 text-sm">
                  Click the chat bubble in the bottom-right corner and type your first message
                </p>
              </div>
              <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-2">
                  What can I ask about?
                </h3>
                <p className="text-gray-600 text-sm">
                  You can ask about any topic covered in our website documentation
                </p>
              </div>
              <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-2">
                  Is there a cost?
                </h3>
                <p className="text-gray-600 text-sm">
                  No, our support chat is completely free for all users
                </p>
              </div>
              <div className="p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-2">
                  Can I use Shift+Enter for new lines?
                </h3>
                <p className="text-gray-600 text-sm">
                  Yes! Press Enter to send, or Shift+Enter to add a new line
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Instructions */}
        <section className="mt-12 p-6 bg-white rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Getting Started with Support Chat
          </h2>
          <ol className="space-y-3 text-gray-600">
            <li className="flex items-start">
              <span className="font-bold text-blue-600 mr-3">1.</span>
              <span>Look for the blue chat button in the bottom-right corner</span>
            </li>
            <li className="flex items-start">
              <span className="font-bold text-blue-600 mr-3">2.</span>
              <span>Click to open the chat panel and see the welcome message</span>
            </li>
            <li className="flex items-start">
              <span className="font-bold text-blue-600 mr-3">3.</span>
              <span>Type your question in the message input field</span>
            </li>
            <li className="flex items-start">
              <span className="font-bold text-blue-600 mr-3">4.</span>
              <span>
                Press Enter to send, or Shift+Enter to add multiple lines
              </span>
            </li>
            <li className="flex items-start">
              <span className="font-bold text-blue-600 mr-3">5.</span>
              <span>
                Watch for the typing indicator while the AI is processing your
                question
              </span>
            </li>
            <li className="flex items-start">
              <span className="font-bold text-blue-600 mr-3">6.</span>
              <span>The AI will respond with information from our knowledge base</span>
            </li>
          </ol>
        </section>
      </main>

      {/* Chat Widget */}
      <ChatWidget />
    </div>
  )
}

// Main Home Export
export default function Home() {
  return <DemoPage />
}
