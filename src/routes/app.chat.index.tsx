import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MessagesSquare, Users, Building2, ShieldCheck, User } from "lucide-react";
import { PageHeader, EmptyState } from "@/components/common";
import { useAuth } from "@/lib/store";
import { Card } from "@/components/ui/card";
import { api } from "@/lib/api";

export const Route = createFileRoute("/app/chat/")({ component: ChatIndex });

function getRoomIcon(roomId: string) {
  if (roomId === "room_owners") return <Building2 className="size-5" />;
  if (roomId === "room_tenants") return <Users className="size-5" />;
  if (roomId === "room_admin") return <ShieldCheck className="size-5" />;
  if (roomId === "room_society") return <MessagesSquare className="size-5" />;
  return <User className="size-5" />;
}

function ChatIndex() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const res = await api.get("/chat/rooms");
        if (res.data.success) {
          setRooms(res.data.data);
        }
      } catch (err) {
        console.error("Failed to fetch chat rooms", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  if (!user) return null;

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading community chats...</div>;
  }

  const accessibleRooms = rooms.filter((r) => r.roles.includes(user.role));

  if (accessibleRooms.length === 0) {
    return <EmptyState title="No chats available" description="You don't have access to any community chats." />;
  }

  return (
    <div className="space-y-4 h-[calc(100vh-6rem)] md:h-auto flex flex-col">
      <PageHeader title="Community Chat" subtitle="Communicate with society members" />
      
      <div className="space-y-2 flex-1 overflow-y-auto">
        {accessibleRooms.map((room) => {
          return (
            <Link key={room.roomId} to="/app/chat/$id" params={{ id: room.roomId }} className="block">
              <Card className="flex items-center gap-4 p-4 hover:bg-accent transition-colors">
                <div className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary shrink-0">
                  {getRoomIcon(room.roomId)}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold">{room.name}</h3>
                  <p className="truncate text-sm text-muted-foreground">{room.description}</p>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
