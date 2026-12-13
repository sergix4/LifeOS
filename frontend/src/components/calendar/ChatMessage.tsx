import { ChatMessageItem } from '../../types/calendar'

interface Props {
  message: ChatMessageItem
}

export default function ChatMessage({ message }: Props) {
  const isUser = message.sender === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm ${
          isUser
            ? 'bg-indigo-600 text-white rounded-br-sm'
            : message.isError
              ? 'bg-amber-50 text-amber-900 border border-amber-200 rounded-bl-sm'
              : 'bg-slate-100 text-slate-800 rounded-bl-sm'
        }`}
      >
        <p className="whitespace-pre-wrap break-words">{message.text}</p>
      </div>
    </div>
  )
}
