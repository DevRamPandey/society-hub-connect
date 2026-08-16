import { createFileRoute, Link } from "@tanstack/react-router";
import { MessagesSquare, Users, Building2, ShieldCheck, User } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/common";
import { useAuth, useCollection } from "@/lib/store";
import { KEYS, type ChatRoom, type Message, type Role } from "@/lib/db";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/app/chat")({ component: ChatIndex });

function getRoomIcon(roomId: string) {
  if (roomId === "room_owners") return <Building2 className="size-5" />;
  if (roomId === "room_tenants") return <Users className="size-5" />;
  if (roomId === "room_admin") return <ShieldCheck className="size-5" />;
  if (roomId === "room_society") return <MessagesSquare className="size-5" />;
  return <User className="size-5" />;
}

function ChatIndex() {
  const { user } = useAuth();
  const rooms = useCollection<ChatRoom>(KEYS.chats);
  const messages = useCollection<Message>(KEYS.messages);

  if (!user) return null;

  const accessibleRooms = rooms.filter((r) => r.roles.includes(user.role as Role));

  if (accessibleRooms.length === 0) {
    return <EmptyState title="No chats available" description="You don't have access to any community chats." />;
  }

  return (
    <div className="space-y-4 h-[calc(100vh-6rem)] md:h-auto flex flex-col">
      <PageHeader title="Community Chat" subtitle="Communicate with society members" />
      
      <div className="space-y-2 flex-1 overflow-y-auto">
        {accessibleRooms.map((room) => {
          const roomMsgs = messages.filter((m) => m.roomId === room.id);
          const lastMsg = roomMsgs.length > 0 ? roomMsgs[roomMsgs.length - 1] : null;

          return (
            <Link key={room.id} to="/app/chat/$id" params={{ id: room.id }}>
              <Card className="flex items-center gap-4 p-4 hover:bg-accent transition-colors">
                <div className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary shrink-0">
                  {getRoomIcon(room.id)}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold">{room.name}</h3>
                  {lastMsg ? (
                    <p className="truncate text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">{lastMsg.authorName}:</span> {lastMsg.text}
                    </p>
                  ) : (
                    <p className="truncate text-sm text-muted-foreground">{room.description}</p>
                  )}
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
