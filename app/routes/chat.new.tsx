import type { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";

interface Member {
  id: string;
  name: string;
  email: string;
}
import { json, redirect } from "@remix-run/node";
import { Form, useLoaderData, useActionData } from "@remix-run/react";

import Button from "~/components/Button";
import TextField from "~/components/TextField";
import { getSupabaseClient } from "~/utils/getSupabaseClient";
import { getUserSession } from "~/session.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await getUserSession(request);
  if (!user) {
    return redirect("/login");
  }

  const supabase = getSupabaseClient();
  const { data: members } = await supabase
    .from("members")
    .select("id, name, email")
    .neq("id", user.id);

  return json({ members: members || [], currentUser: user });
}

export async function action({ request }: ActionFunctionArgs) {
  const user = await getUserSession(request);
  if (!user) {
    return redirect("/login");
  }

  const formData = await request.formData();
  const roomName = formData.get("roomName");
  const memberIds = formData.getAll("members");

  if (!roomName || typeof roomName !== "string") {
    return json({ error: "Room name is required" }, { status: 400 });
  }

  const supabase = getSupabaseClient();

  const { data: newRoom, error: roomError } = await supabase
    .from("chat_rooms")
    .insert({
      name: roomName,
      created_by: user.id,
    })
    .select()
    .single();

  if (roomError) {
    return json({ error: roomError.message }, { status: 500 });
  }

  const membersToAdd = [user.id, ...memberIds];
  const { error: membersError } = await supabase
    .from("chat_room_members")
    .insert(
      membersToAdd.map((memberId) => ({
        room_id: newRoom.id,
        member_id: memberId,
      }))
    );

  if (membersError) {
    return json({ error: membersError.message }, { status: 500 });
  }

  return redirect(`/chat/${newRoom.id}`);
}

export default function NewChatRoom() {
  const { members } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  return (
    <div className="flex-1 flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-8 bg-white rounded-lg shadow">
        <h1 className="text-2xl font-semibold mb-6">Create New Chat Room</h1>
        {actionData?.error && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded">
            {actionData.error}
          </div>
        )}
        <Form method="post" className="space-y-4">
          <TextField
            id="roomName"
            label="Room Name"
            name="roomName"
            type="text"
            required
            placeholder="Enter room name"
          />
          <div>
            <label htmlFor="members-list" className="block text-sm font-medium text-gray-700 mb-2">
              Add Members
            </label>
            <div id="members-list" className="space-y-2 max-h-48 overflow-y-auto border rounded p-2">
              {members.length === 0 ? (
                <p className="text-sm text-gray-500">No other members available</p>
              ) : (
                members.map((member: Member) => (
                  <label key={member.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="members"
                      value={member.id}
                      className="rounded"
                    />
                    <span className="text-sm">
                      {member.name} ({member.email})
                    </span>
                  </label>
                ))
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="submit" className="flex-1">
              Create Room
            </Button>
            <Button
              type="button"
              onClick={() => window.history.back()}
              className="flex-1 bg-gray-500 hover:bg-gray-600"
            >
              Cancel
            </Button>
          </div>
        </Form>
      </div>
    </div>
  );
}
