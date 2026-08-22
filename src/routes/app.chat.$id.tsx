import { useState, useRef, useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Send, Paperclip, Loader2, Image as ImageIcon, Video, Music } from "lucide-react";
import { io, Socket } from "socket.io-client";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState, Initials } from "@/components/common";
import { useAuth } from "@/lib/store";
import { api } from "@/lib/api";

export const Route = createFileRoute("/app/chat/$id")({ component: ChatRoomDetail });

// Derive socket URL from VITE_API_URL or use default local port
const SOCKET_URL = import.meta.env['VITE_API_URL'] ? import.meta.env['VITE_API_URL'].replace("/api", "") : "http://localhost:5001";

function ChatRoomDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [room, setRoom] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  
  const endRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const socketRef = useRef<Socket | null>(null);

  // Initialize Socket and Fetch History
  useEffect(() => {
    if (!user) return;

    // 1. Fetch Room Details (to check access)
    const initChat = async () => {
      try {
        const roomsRes = await api.get("/chat/rooms");
        const foundRoom = roomsRes.data.data.find((r: any) => r.roomId === id);
        
        if (!foundRoom) {
          toast.error("Room not found");
          return;
        }
        if (!foundRoom.roles.includes(user.role)) {
          toast.error("Access denied");
          return;
        }
        setRoom(foundRoom);

        // 2. Fetch History
        const msgsRes = await api.get(`/chat/rooms/${id}/messages`);
        setMessages(msgsRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    initChat();

    // 3. Connect Socket
    const socket = io(SOCKET_URL);
    socketRef.current = socket;

    socket.emit("join_room", id);

    socket.on("receive_message", (newMsg) => {
      setMessages((prev) => [...prev, newMsg]);
    });

    return () => {
      socket.disconnect();
    };
  }, [id, user]);

  // Scroll to bottom on new message
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (loading) {
    return <div className="flex items-center justify-center h-[calc(100vh-6rem)]"><Loader2 className="size-8 animate-spin text-primary" /></div>;
  }

  if (!room) return <EmptyState title="Chat not found" description="This chat room doesn't exist or you lack permission." />;

  const sendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!text.trim() || !user || !socketRef.current) return;
    
    socketRef.current.emit("send_message", {
      roomId: id,
      authorId: (user as any)._id || user.id,
      authorName: user.name,
      authorRole: user.role,
      text: text.trim(),
    });
    
    setText("");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !socketRef.current) return;

    // Soft limit check (e.g. 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File is too large. Limit is 10MB.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      let mediaType = "document";
      if (file.type.startsWith("image/")) mediaType = "image";
      else if (file.type.startsWith("audio/")) mediaType = "audio";
      else if (file.type.startsWith("video/")) mediaType = "video";

      const res = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      const mediaUrl = res.data.data.url;

      socketRef.current.emit("send_message", {
        roomId: id,
        authorId: (user as any)._id || user.id,
        authorName: user.name,
        authorRole: user.role,
        text: "",
        mediaUrl,
        mediaType,
      });

    } catch (err) {
      console.error(err);
      toast.error("Failed to upload file.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const renderMedia = (msg: any) => {
    if (!msg.mediaUrl) return null;
    switch (msg.mediaType) {
      case "image":
        return <img src={msg.mediaUrl} alt="attachment" className="mt-2 max-w-[240px] md:max-w-xs rounded-xl border border-white/20 object-cover shadow-sm" />;
      case "video":
        return <video src={msg.mediaUrl} controls className="mt-2 max-w-[240px] md:max-w-xs rounded-xl border border-white/20 shadow-sm" />;
      case "audio":
        return <audio src={msg.mediaUrl} controls className="mt-2 w-full max-w-[240px] md:max-w-xs rounded-full shadow-sm" />;
      default:
        return (
          <a href={msg.mediaUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs underline opacity-80 hover:opacity-100">
            View Attachment
          </a>
        );
    }
  };

  return (
    <div className="flex flex-col -mx-4 -mt-4 -mb-28 px-2 pt-3 pb-24 h-[calc(100dvh-60px)] md:static md:m-0 md:p-0 md:h-[calc(100vh-110px)] animate-in fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 px-2 mb-3 md:px-0">
        <button onClick={() => navigate({ to: "/app/chat" })} className="inline-flex items-center justify-center size-9 rounded-full bg-accent text-accent-foreground hover:bg-accent/80 transition-colors shadow-sm">
          <ArrowLeft className="size-4" />
        </button>
        <div className="flex-1">
          <h1 className="font-semibold text-lg leading-tight">{room.name}</h1>
          <p className="text-[11px] text-muted-foreground">{room.description}</p>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col bg-card md:rounded-2xl border-y md:border shadow-sm relative">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-gradient-to-b from-background/30 to-background/10">
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <EmptyState title="No messages yet" description="Start the conversation!" />
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.authorId === ((user as any)?._id || user?.id);
              return (
                <div key={msg._id || Math.random()} className={`flex gap-2.5 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                  {!isMe && <Initials name={msg.authorName} className="size-8 text-[10px] shrink-0 mt-1 shadow-sm border border-primary/10 bg-primary/5 text-primary" />}
                  <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[85%] md:max-w-[70%]`}>
                    {!isMe && <span className="text-[10px] text-muted-foreground ml-1 mb-1 font-medium">{msg.authorName} <span className="opacity-50">· {msg.authorRole}</span></span>}
                    
                    <div className={`px-4 py-2 text-[14.5px] leading-relaxed shadow-sm
                      ${isMe ? 'bg-primary text-primary-foreground rounded-2xl rounded-tr-sm' 
                             : 'bg-accent/40 border border-border/40 text-foreground rounded-2xl rounded-tl-sm'}`}>
                      {msg.text && <div>{msg.text}</div>}
                      {renderMedia(msg)}
                    </div>
                    
                    <span className="text-[9px] text-muted-foreground mt-1 opacity-70 px-1">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>

        {/* Input Area */}
        <div className="p-3 bg-card/95 backdrop-blur-xl border-t border-border/50">
          <form onSubmit={sendMessage} className="flex gap-2 items-center max-w-4xl mx-auto">
            {/* Hidden File Input */}
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              onChange={handleFileUpload} 
              accept="image/*,audio/*,video/*"
            />
            
            <Button 
              type="button" 
              variant="ghost" 
              size="icon" 
              className="rounded-full shrink-0 text-muted-foreground hover:text-primary hover:bg-primary/10 h-10 w-10 transition-colors"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? <Loader2 className="size-5 animate-spin" /> : <Paperclip className="size-5" />}
            </Button>
            
            <Input 
              value={text} 
              onChange={(e) => setText(e.target.value)} 
              placeholder={uploading ? "Uploading media..." : "Message..."} 
              className="rounded-full bg-accent/30 border-accent focus-visible:ring-1 focus-visible:ring-primary/40 h-11 px-5 shadow-inner flex-1" 
              disabled={uploading}
            />
            
            <Button 
              type="submit" 
              size="icon" 
              className="rounded-full shrink-0 h-11 w-11 shadow bg-primary text-primary-foreground hover:bg-primary/90 transition-all active:scale-95 disabled:opacity-50" 
              disabled={(!text.trim() && !uploading) || uploading}
            >
              <Send className="size-4 ml-0.5" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
