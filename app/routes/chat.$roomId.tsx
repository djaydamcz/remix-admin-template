import type { LoaderFunctionArgs, ActionFunctionArgs } from "@remix-run/node";

interface MessageData {
  id: string;
  content: string;
  created_at: string;
  sender: {
    id: string;
    name: string;
    avatar_url: string;
  };
}
import { json, redirect } from "@remix-run/node";
import { useLoaderData, useParams } from "@remix-run/react";
import { useEffect, useRef } from "react";
import invariant from "tiny-invariant";

import ChatMessage from "~/components/ChatMessage";
import MessageInput from "~/components/MessageInput";
import { getSupabaseClient } from "~/utils/getSupabaseClient";
import { getUserSession } from "~/session.server";

export async function loader({ request, params }: LoaderFunctionArgs) {
  const user = await getUserSession(request);
  if (!user) {
    return redirect("/login");
  }

  const { roomId } = params;
  invariant(roomId, "roomId is required");

  const supabase = getSupabaseClient();

  const [roomResult, messagesResult] = await Promise.all([
    supabase.from("chat_rooms").select("*").eq("id", roomId).single(),
    supabase
      .from("messages")
      .select(`
        id,
        content,
        created_at,
        sender:sender_id (
          id,
          name,
          avatar_url
        )
      `)
      .eq("room_id", roomId)
      .order("created_at", { ascending: true }),
  ]);

  if (roomResult.error) {
    throw new Response("Room not found", { status: 404 });
  }

  return json({
    room: roomResult.data,
    messages: messagesResult.data || [],
    currentUserId: user.id,
  });
}

export async function action({ request, params }: ActionFunctionArgs) {
  const user = await getUserSession(request);
  if (!user) {
    return redirect("/login");
  }

  const { roomId } = params;
  invariant(roomId, "roomId is required");

  const formData = await request.formData();
  const content = formData.get("content");

  if (!content || typeof content !== "string") {
    return json({ error: "Content is required" }, { status: 400 });
  }

  const supabase = getSupabaseClient();

  const { error } = await supabase.from("messages").insert({
    room_id: roomId,
    sender_id: user.id,
    content,
  });

  if (error) {
    return json({ error: error.message }, { status: 500 });
  }

  return redirect(`/chat/${roomId}`);
}

export default function ChatRoom() {
  const { room, messages, currentUserId } = useLoaderData<typeof loader>();
  const params = useParams();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      <div className="border-b p-4 bg-white">
        <h1 className="text-xl font-semibold">{room.name}</h1>
      </div>
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            No messages yet. Start the conversation!
          </div>
        ) : (
          messages.map((message: MessageData) => (
            <ChatMessage
              key={message.id}
              message={message}
              currentUserId={currentUserId}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      <MessageInput roomId={params.roomId!} />
    </div>
  );
}
