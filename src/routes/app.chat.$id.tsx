import { useState, useRef, useEffect } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { ArrowLeft, Send } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState, Initials } from "@/components/common";
import { useAuth, useCollection } from "@/lib/store";
import { KEYS, addItem, updateItem, type ChatRoom, type Message, type Role } from "@/lib/db";
import { uid } from "@/lib/db";

export const Route = createFileRoute("/app/chat/$id")({ component: ChatRoomDetail });

function ChatRoomDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const rooms = useCollection<ChatRoom>(KEYS.chats);
  const messages = useCollection<Message>(KEYS.messages);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const room = rooms.find((r) => r.id === id);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!room) return <EmptyState title="Chat not found" description="This chat room doesn't exist." />;
  if (!user || !room.roles.includes(user.role as Role)) {
    return <EmptyState title="Access denied" description="You don't have permission to view this chat." />;
  }

  const thread = messages.filter((m) => m.roomId === room.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  const sendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!text.trim()) return;
    
    addItem<Message>(KEYS.messages, {
      roomId: room.id,
      authorId: user.id,
      authorName: user.name,
      authorRole: user.role as Role,
      text: text.trim(),
      createdAt: new Date().toISOString(),
    });
    
    setText("");
  };

  return (
    <div className="flex h-[calc(100vh-6rem)] md:h-[calc(100vh-2rem)] flex-col space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate({ to: "/app/chat" })} className="inline-flex items-center justify-center size-8 rounded-full bg-accent text-accent-foreground hover:bg-accent/80 transition-colors">
          <ArrowLeft className="size-4" />
        </button>
        <div>
          <h1 className="font-semibold">{room.name}</h1>
          <p className="text-xs text-muted-foreground">{room.description}</p>
        </div>
      </div>

      <Card className="flex-1 overflow-hidden flex flex-col bg-background/50 relative">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {thread.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <EmptyState title="No messages yet" description="Start the conversation!" />
            </div>
          ) : (
            thread.map((msg) => {
              const isMe = msg.authorId === user.id;
              return (
                <div key={msg.id} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                  {!isMe && <Initials name={msg.authorName} className="size-8 text-xs shrink-0 mt-1" />}
                  <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[75%]`}>
                    {!isMe && <span className="text-[10px] text-muted-foreground ml-1 mb-1">{msg.authorName} · {msg.authorRole}</span>}
                    <div className={`px-3 py-2 rounded-2xl text-sm ${isMe ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-accent text-accent-foreground rounded-tl-sm'}`}>
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-muted-foreground mt-1 opacity-70">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>

        <div className="p-3 bg-background border-t">
          <form onSubmit={sendMessage} className="flex gap-2">
            <Input 
              value={text} 
              onChange={(e) => setText(e.target.value)} 
              placeholder="Type a message..." 
              className="rounded-full bg-accent/50 border-none" 
            />
            <Button type="submit" size="icon" className="rounded-full shrink-0" disabled={!text.trim()}>
              <Send className="size-4" />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
