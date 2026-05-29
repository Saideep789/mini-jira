import { io, Socket } from "socket.io-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(`${API_URL}/ws`, {
      autoConnect: false,
      withCredentials: true,
    });
  }
  return socket;
}

export function connectSocket(workspaceId: string, userId: string) {
  const s = getSocket();
  if (!s.connected) {
    s.connect();
    s.once("connect", () => {
      s.emit("join", { workspaceId, userId });
    });
  } else {
    s.emit("join", { workspaceId, userId });
  }
  return s;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
