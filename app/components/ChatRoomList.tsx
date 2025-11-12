import { Link } from "@remix-run/react";
import { formatDate } from "~/utils/formatDate";

interface ChatRoom {
  id: string;
  name: string;
  created_at: string;
  lastMessage?: {
    content: string;
    created_at: string;
  };
}

interface ChatRoomListProps {
  rooms: ChatRoom[];
  currentRoomId?: string;
}

export default function ChatRoomList({ rooms, currentRoomId }: ChatRoomListProps) {
  return (
    <div className="w-64 bg-white border-r overflow-y-auto">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">Chat Rooms</h2>
      </div>
      <div className="divide-y">
        {rooms.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            No chat rooms available
          </div>
        ) : (
          rooms.map((room) => (
            <Link
              key={room.id}
              to={`/chat/${room.id}`}
              className={`block p-4 hover:bg-gray-50 transition-colors ${
                currentRoomId === room.id ? 'bg-blue-50' : ''
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-medium text-sm truncate flex-1">
                  {room.name}
                </h3>
                {room.lastMessage && (
                  <span className="text-xs text-gray-500 ml-2">
                    {formatDate(room.lastMessage.created_at)}
                  </span>
                )}
              </div>
              {room.lastMessage && (
                <p className="text-xs text-gray-600 truncate">
                  {room.lastMessage.content}
                </p>
              )}
            </Link>
          ))
        )}
      </div>
      <div className="p-4 border-t">
        <Link
          to="/chat/new"
          className="block w-full text-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          New Chat Room
        </Link>
      </div>
    </div>
  );
}
