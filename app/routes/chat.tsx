import type { LoaderFunctionArgs } from "@remix-run/node";

interface RoomMembership {
  room: {
    id: string;
    name: string;
    created_at: string;
  } | null;
}

interface Room {
  id: string;
  name: string;
  created_at: string;
}
import { json, redirect } from "@remix-run/node";
import { Outlet, useLoaderData } from "@remix-run/react";

import ChatRoomList from "~/components/ChatRoomList";
import { getSupabaseClient } from "~/utils/getSupabaseClient";
import { getUserSession } from "~/session.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await getUserSession(request);
  if (!user) {
    return redirect("/login");
  }

  const supabase = getSupabaseClient();

  const { data: roomMemberships } = await supabase
    .from("chat_room_members")
    .select(`
      room:room_id (
        id,
        name,
        created_at
      )
    `)
    .eq("member_id", user.id);

  const rooms = roomMemberships?.map((rm: RoomMembership) => rm.room).filter(Boolean) as Room[] || [];

  const roomsWithLastMessage = await Promise.all(
    rooms.map(async (room: Room) => {
      const { data: lastMessage } = await supabase
        .from("messages")
        .select("content, created_at")
        .eq("room_id", room.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      return {
        ...room,
        lastMessage,
      };
    })
  );

  return json({ rooms: roomsWithLastMessage, currentUser: user });
}

export default function ChatLayout() {
  const { rooms } = useLoaderData<typeof loader>();

  return (
    <div className="flex h-screen">
      <ChatRoomList rooms={rooms} />
      <div className="flex-1 flex flex-col">
        <Outlet />
      </div>
    </div>
  );
}
