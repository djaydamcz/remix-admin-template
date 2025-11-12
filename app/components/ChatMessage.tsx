import { formatDate } from "~/utils/formatDate";
import { getInitials } from "~/utils/getInitials";

interface ChatMessageProps {
  message: {
    id: string;
    content: string;
    created_at: string;
    sender: {
      id: string;
      name: string;
      avatar_url: string;
    };
  };
  currentUserId: string;
}

export default function ChatMessage({ message, currentUserId }: ChatMessageProps) {
  const isOwnMessage = message.sender.id === currentUserId;

  return (
    <div className={`flex gap-3 mb-4 ${isOwnMessage ? 'flex-row-reverse' : ''}`}>
      <div className="flex-shrink-0">
        {message.sender.avatar_url ? (
          <img
            src={message.sender.avatar_url}
            alt={message.sender.name}
            className="w-10 h-10 rounded-full"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold">
            {getInitials(message.sender.name)}
          </div>
        )}
      </div>
      <div className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'} max-w-[70%]`}>
        <div className="flex items-baseline gap-2 mb-1">
          <span className={`text-sm font-medium ${isOwnMessage ? 'text-right' : ''}`}>
            {isOwnMessage ? 'You' : message.sender.name}
          </span>
          <span className="text-xs text-gray-500">
            {formatDate(message.created_at)}
          </span>
        </div>
        <div
          className={`rounded-lg px-4 py-2 ${
            isOwnMessage
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-900'
          }`}
        >
          <p className="text-sm break-words">{message.content}</p>
        </div>
      </div>
    </div>
  );
}
