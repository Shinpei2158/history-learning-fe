"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import toast from "react-hot-toast";
import io, { Socket } from "socket.io-client";

interface SocketContextType {
  socket: Socket | null;
  onlineUsers: string[];
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  onlineUsers: [],
});

interface SocketProviderProps {
  children: ReactNode;
}

export const SocketProvider = ({ children }: SocketProviderProps) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);

  useEffect(() => {
    const newSocket = io(process.env.NEXT_PUBLIC_API_URL as string, {
      withCredentials: true,
      transports: ["websocket"],
    });

    setSocket(newSocket);

    // 🔹 Khi kết nối socket thành công
    newSocket.on("connect", () => {
      console.log("Socket connected:", newSocket.id);
    });

    newSocket.on("disconnect", () => {
      console.log("Socket disconnected");
    });

    // 🔹 Nhận danh sách người online ban đầu
    newSocket.on("online_users", (users: string[]) => {
      setOnlineUsers(users);
    });

    // 🔹 Khi có thay đổi trạng thái online/offline
    newSocket.on(
      "update_status",
      ({ userId, isOnline }: { userId: string; isOnline: boolean }) => {
        setOnlineUsers((prev) => {
          if (isOnline && !prev.includes(userId)) {
            return [...prev, userId];
          }
          if (!isOnline) {
            return prev.filter((id) => id !== userId);
          }
          return prev;
        });
      }
    );

    // 🔹 Khi nhận được lời mời kết bạn
    newSocket.on("friend:received", ({ from }) => {
      toast(`Bạn nhận được lời mời kết bạn từ ${from}`);
      // Gửi sự kiện để FriendPage cập nhật danh sách yêu cầu
      window.dispatchEvent(
        new CustomEvent("friend:received", { detail: { from } })
      );
    });

    // 🔹 Khi lời mời kết bạn được chấp nhận
    newSocket.on("friend:acceptedByFriend", ({ from }) => {
      toast.success(`${from} đã chấp nhận lời mời kết bạn!`);
      // Gửi sự kiện để FriendPage cập nhật danh sách bạn bè
      window.dispatchEvent(
        new CustomEvent("friend:accepted", { detail: { from } })
      );
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
