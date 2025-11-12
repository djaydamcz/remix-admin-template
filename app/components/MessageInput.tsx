import { Form } from "@remix-run/react";
import { useState } from "react";
import Button from "./Button";

interface MessageInputProps {
  roomId: string;
  disabled?: boolean;
}

export default function MessageInput({ roomId, disabled = false }: MessageInputProps) {
  const [message, setMessage] = useState("");

  const handleSubmit = () => {
    setMessage("");
  };

  return (
    <Form
      method="post"
      onSubmit={handleSubmit}
      className="flex gap-2 p-4 bg-white border-t"
    >
      <input type="hidden" name="roomId" value={roomId} />
      <input
        type="text"
        name="content"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type your message..."
        disabled={disabled}
        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        autoComplete="off"
      />
      <Button
        type="submit"
        disabled={!message.trim() || disabled}
      >
        Send
      </Button>
    </Form>
  );
}
