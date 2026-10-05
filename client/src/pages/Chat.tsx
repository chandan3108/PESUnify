import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { api } from "../lib/api.js";
import { getSocket } from "../lib/socket.js";
import {
  MessageSquare,
  Send,
  Users,
  Shield,
  Clock,
  ArrowLeft,
} from "lucide-react";

export const Chat: React.FC = () => {
  const { id: routeRoomId } = useParams<{ id?: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [rooms, setRooms] = useState<any[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(routeRoomId || null);
  const [roomData, setRoomData] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<any>(null);

  const loadRooms = () => {
    api("/chat/rooms")
      .then((data) => {
        setRooms(data);
        if (!activeRoomId && data.length > 0) {
          setActiveRoomId(data[0].id);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const loadMessages = (roomId: string) => {
    api(`/chat/rooms/${roomId}/messages`)
      .then((res) => {
        setRoomData(res.room);
        setMessages(res.messages);
      })
      .catch((err) => {
        console.error("Messages load error:", err);
      });
  };

  useEffect(() => {
    loadRooms();
  }, []);

  useEffect(() => {
    if (routeRoomId) {
      setActiveRoomId(routeRoomId);
    }
  }, [routeRoomId]);

  useEffect(() => {
    if (activeRoomId) {
      loadMessages(activeRoomId);
    }
  }, [activeRoomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUser]);

  // Socket.IO event listeners
  useEffect(() => {
    const socket = getSocket();

    const handleNewMessage = (msg: any) => {
      if (msg.roomId === activeRoomId) {
        setMessages((prev) => [...prev, msg]);
      }
      setRooms((prev) =>
        prev.map((r) =>
          r.id === msg.roomId
            ? { ...r, last: { body: msg.body, at: msg.createdAt }, updated: Date.now() }
            : r
        )
      );
    };

    const handleTyping = (data: { roomId: string; name: string }) => {
      if (data.roomId === activeRoomId) {
        setTypingUser(data.name);
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
          setTypingUser(null);
        }, 2000);
      }
    };

    const handleRoomsChanged = () => {
      loadRooms();
    };

    socket.on("new_message", handleNewMessage);
    socket.on("typing", handleTyping);
    socket.on("rooms_changed", handleRoomsChanged);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("typing", handleTyping);
      socket.off("rooms_changed", handleRoomsChanged);
    };
  }, [activeRoomId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !activeRoomId) return;

    const body = inputMessage.trim();
    setInputMessage("");

    const socket = getSocket();
    socket.emit("send_message", { roomId: activeRoomId, body }, (res: any) => {
      if (!res?.ok) {
        alert(res?.error || "Failed to send message");
      }
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputMessage(e.target.value);
    if (activeRoomId) {
      getSocket().emit("typing", { roomId: activeRoomId });
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col md:flex-row h-[720px] max-w-5xl mx-auto animate-in fade-in duration-300">
      {/* SIDEBAR: ROOMS LIST */}
      <div className="w-full md:w-80 border-r border-slate-200 flex flex-col flex-shrink-0 bg-slate-50/50">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-600" />
            <h2 className="font-extrabold text-slate-900 text-sm">Discussions & Chats</h2>
          </div>
          <span className="text-[11px] font-semibold text-slate-400">
            {rooms.length} active
          </span>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
          {rooms.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              No conversations yet. Connect with someone or join a hackathon team to start chatting!
            </div>
          ) : (
            rooms.map((rm) => {
              const isSelected = rm.id === activeRoomId;
              return (
                <button
                  type="button"
                  key={rm.id}
                  onClick={() => {
                    setActiveRoomId(rm.id);
                    navigate(`/chat/${rm.id}`);
                  }}
                  className={`w-full text-left p-3 rounded-2xl transition-all flex items-start gap-3 ${
                    isSelected
                      ? "bg-white text-slate-900 shadow-sm border border-slate-200 font-bold"
                      : "hover:bg-slate-100/80 text-slate-700"
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                    style={{ backgroundColor: rm.avatarColor || "#6366f1" }}
                  >
                    {rm.name ? rm.name[0] : "C"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-xs truncate">{rm.name}</span>
                      {rm.last && (
                        <span className="text-[10px] text-slate-400 flex-shrink-0">
                          {new Date(rm.last.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5 font-normal">
                      {rm.last ? rm.last.body : "No messages yet"}
                    </p>
                    {rm.kind === "TEAM" && (
                      <span className="inline-block text-[9px] font-bold px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-700 mt-1">
                        TEAM CHAT
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* MAIN CHAT AREA */}
      <div className="flex-1 flex flex-col bg-white">
        {roomData ? (
          <>
            {/* Chat Room Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white z-10">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-base font-bold"
                  style={{ backgroundColor: roomData.avatarColor || "#6366f1" }}
                >
                  {roomData.name ? roomData.name[0] : "C"}
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">{roomData.name}</h3>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    {roomData.kind === "DM" ? (
                      <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                        <Shield className="w-3 h-3 text-emerald-600" /> End-to-end verified DM
                      </span>
                    ) : (
                      <span>{roomData.members?.length || 2} team members</span>
                    )}
                  </div>
                </div>
              </div>

              {roomData.expiresAt && (
                <div className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-amber-600" />
                  Expires after project
                </div>
              )}
            </div>

            {/* Messages Scroll View */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/40">
              {messages.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-400">
                  This is the beginning of your conversation. Send a message to start collaborating!
                </div>
              ) : (
                messages.map((m) => {
                  const isMine = m.sender.id === user?.id;
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                    >
                      {!isMine && (
                        <span className="text-[10px] font-bold text-slate-500 mb-1 ml-1">
                          {m.sender.name}
                        </span>
                      )}
                      <div
                        className={`max-w-md rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-sm ${
                          isMine
                            ? "bg-indigo-600 text-white rounded-br-none"
                            : "bg-white text-slate-800 border border-slate-200/80 rounded-bl-none"
                        }`}
                      >
                        {m.body}
                      </div>
                      <span className="text-[9px] text-slate-400 mt-1 px-1">
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  );
                })
              )}

              {/* Realtime Typing Indicator */}
              {typingUser && (
                <div className="text-[11px] text-indigo-600 font-semibold italic animate-pulse">
                  {typingUser} is typing...
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSend} className="p-3 border-t border-slate-100 flex items-center gap-2 bg-white">
              <input
                type="text"
                value={inputMessage}
                onChange={handleInputChange}
                placeholder="Type a message..."
                className="flex-1 text-xs px-4 py-2.5 bg-slate-100 rounded-xl focus:bg-white border border-transparent focus:border-indigo-400 outline-none"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim()}
                className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white transition-all shadow-sm"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 text-xs">
            <MessageSquare className="w-12 h-12 text-slate-200 mb-2" />
            <p className="font-semibold text-slate-600">Select a conversation</p>
            <p className="text-slate-400 mt-1">Choose a direct message or team discussion from the left sidebar.</p>
          </div>
        )}
      </div>
    </div>
  );
};
