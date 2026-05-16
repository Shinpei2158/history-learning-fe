"use client";

import type React from "react";

import { useEffect, useState } from "react";
import {
  Loader2,
  UserPlus,
  Check,
  X,
  Search,
  Users,
  UserSearch,
  Mail,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";
import AvatarWithFrame from "./Avatar";

interface Friend {
  id: string;
  username: string;
  avatar?: string;
  frame?: string;
}

interface RequestUser {
  _id: string;
  username: string;
  avatar?: string;
  frame?: string;
}

interface CurrentUser {
  id: string;
  username: string;
  email: string;
  fullName?: string;
  role: string;
  avatar?: string;
}

type TabType = "friends" | "search" | "requests";

export default function FriendsSidebar() {
  const onlineUsers: string[] = [];

  const [friends, setFriends] = useState<Friend[]>([]);
  const [requests, setRequests] = useState<RequestUser[]>([]);
  const [search, setSearch] = useState("");
  const [searchResult, setSearchResult] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [collapsed, setCollapsed] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>("friends");

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`,
          { withCredentials: true }
        );
        setCurrentUser(res.data);
      } catch (err) {
        console.error("Lỗi lấy currentUser:", err);
      }
    };
    fetchCurrentUser();
  }, []);

  const refreshFriends = async () => {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/friendship/list`,
        { withCredentials: true }
      );
      setFriends(res.data || []);
    } catch (err) {
      console.error("Lỗi cập nhật danh sách bạn bè:", err);
    }
  };

  const refreshRequests = async () => {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/friendship/requests`,
        {
          withCredentials: true,
        }
      );
      setRequests(res.data || []);
    } catch (err) {
      console.error("Lỗi cập nhật danh sách yêu cầu:", err);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        await Promise.all([refreshFriends(), refreshRequests()]);
      } catch (err) {
        console.error("Lỗi khi load dữ liệu:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const handleFriendReceived = () => {
      console.log(" Nhận yêu cầu kết bạn mới!");
      refreshRequests();
    };

    const handleFriendAccepted = () => {
      console.log(" Yêu cầu kết bạn được chấp nhận!");
      refreshFriends();
    };

    window.addEventListener("friend:received", handleFriendReceived);
    window.addEventListener("friend:accepted", handleFriendAccepted);

    return () => {
      window.removeEventListener("friend:received", handleFriendReceived);
      window.removeEventListener("friend:accepted", handleFriendAccepted);
    };
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!search.trim()) return;

    try {
      setLoadingSearch(true);
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/users/search?username=${search}`,
        {
          withCredentials: true,
        }
      );

      // Lọc bỏ chính mình khỏi kết quả
      const filtered = res.data.filter((u: Friend) => u.id !== currentUser?.id);
      setSearchResult(filtered || []);
    } catch (err) {
      console.error("Lỗi tìm kiếm:", err);
      setSearchResult([]);
    } finally {
      setLoadingSearch(false);
    }
  };

  const sendRequest = async (friendId: string) => {
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/friendship/add/${friendId}`,
        {},
        { withCredentials: true }
      );

      setSearchResult((prev) => prev.filter((f) => f.id !== friendId));
      toast.success("Đã gửi lời mời kết bạn!");
    } catch (err) {
      console.error(err);
      alert("Không thể gửi lời mời kết bạn!");
    }
  };

  const acceptRequest = async (friendId: string) => {
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/friendship/accept/${friendId}`,
        {},
        { withCredentials: true }
      );

      setRequests((prev) => prev.filter((r) => r._id !== friendId));
      await refreshFriends();
      toast.success("Kết bạn thành công!");
    } catch (err) {
      console.error(err);
    }
  };

  const rejectRequest = async (friendId: string) => {
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/friendship/reject/${friendId}`,
        {},
        { withCredentials: true }
      );
      setRequests((prev) => prev.filter((r) => r._id !== friendId));
      toast.error("Đã từ chối lời mời kết bạn!");
    } catch (err) {
      console.error(err);
    }
  };

  if (loading)
    return (
      <div className="p-4 text-center text-gray-500">
        <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-gray-400" />
        <p className="text-xs">Đang tải...</p>
      </div>
    );

  return (
    <aside
      className={`fixed top-16 right-0 z-20 bg-white border-l border-gray-200 h-[calc(100vh-4rem)] flex flex-col transition-transform duration-300 ease-in-out shadow-sm ${
        collapsed ? "translate-x-[95%]" : "translate-x-0"
      } w-64`}
    >
      {/* Nút toggle sidebar */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -left-3 top-6 bg-white border border-gray-200 text-gray-600 rounded-full p-1.5 shadow-md hover:shadow-lg hover:scale-110 transition-all duration-200 z-10 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200"
      >
        {!collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      {/* Header */}
      {!collapsed && (
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-lg font-bold">Bạn bè</h2>
            <p className="text-blue-100 text-xs mt-0.5">Quản lý kết nối</p>
          </div>
        </div>
      )}

      {/* Nội dung chính */}
      {!collapsed && (
        <div className="flex-1 overflow-y-auto p-3 min-h-0">
          {/* Friends Tab */}
          {activeTab === "friends" && (
            <div className="space-y-2">
              <h3 className="font-semibold text-gray-800 text-sm mb-3">
                Danh sách bạn bè ({friends.length})
              </h3>
              {friends.length === 0 ? (
                <p className="text-gray-500 text-center py-6 text-xs">
                  Chưa có bạn bè nào.
                </p>
              ) : (
                friends.map((friend) => {
                  const isOnline = onlineUsers.includes(friend.id);
                  return (
                    <div
                      key={friend.id}
                      className="flex items-center gap-2 p-2 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer"
                    >
                      <div className="relative flex-shrink-0">
                        <AvatarWithFrame
                          avatar={friend.avatar}
                          frame={friend.frame}
                          size={40}
                        />
                        {isOnline && (
                          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full"></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 truncate text-sm">
                          {friend.username}
                        </p>
                        <p className="text-xs text-gray-500">
                          {isOnline ? "Online" : "Offline"}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Search Tab */}
          {activeTab === "search" && (
            <div className="space-y-3">
              <form onSubmit={handleSearch} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Tìm bạn bè..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="flex-1 border border-gray-300 rounded-lg px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="bg-blue-600 text-white rounded-lg px-2 py-1.5 hover:bg-blue-700 transition-colors flex-shrink-0"
                >
                  <Search size={14} />
                </button>
              </form>

              {loadingSearch ? (
                <p className="text-gray-500 text-center py-3 text-xs">
                  Đang tìm kiếm...
                </p>
              ) : searchResult.length > 0 ? (
                <div className="space-y-2">
                  {searchResult.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-2 rounded-lg hover:bg-blue-50 transition-colors"
                    >
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <AvatarWithFrame
                          avatar={user.avatar}
                          frame={user.frame}
                          size={40}
                        />
                        <span className="font-medium text-gray-800 truncate text-sm">
                          {user.username}
                        </span>
                      </div>
                      <button
                        onClick={() => sendRequest(user.id)}
                        className="flex items-center gap-1 px-2 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-xs whitespace-nowrap ml-1 flex-shrink-0"
                      >
                        <UserPlus size={12} /> Kết bạn
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                search && (
                  <p className="text-gray-500 text-center py-3 text-xs">
                    Không tìm thấy người dùng nào
                  </p>
                )
              )}
            </div>
          )}

          {/* Requests Tab */}
          {activeTab === "requests" && (
            <div className="space-y-2">
              <h3 className="font-semibold text-gray-800 text-sm mb-3">
                Lời mời kết bạn ({requests.length})
              </h3>
              {requests.length === 0 ? (
                <p className="text-gray-500 text-center py-6 text-xs">
                  Không có lời mời nào.
                </p>
              ) : (
                requests.map((req) => (
                  <div
                    key={req._id}
                    className="flex items-center justify-between p-2 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <AvatarWithFrame
                        avatar={req.avatar}
                        frame={req.frame}
                        size={40}
                      />
                      <span className="font-medium text-gray-800 truncate text-sm">
                        {req.username}
                      </span>
                    </div>
                    <div className="flex gap-1 ml-1 flex-shrink-0">
                      <button
                        onClick={() => acceptRequest(req._id)}
                        className="p-1.5 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
                        title="Chấp nhận"
                      >
                        <Check size={14} />
                      </button>
                      <button
                        onClick={() => rejectRequest(req._id)}
                        className="p-1.5 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
                        title="Từ chối"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* Footer Tabs - nằm cố định đáy sidebar */}
      {!collapsed && (
        <div className="border-t border-gray-200 bg-gray-50 flex flex-shrink-0">
          <button
            onClick={() => setActiveTab("friends")}
            className={`flex-1 flex items-center justify-center gap-1 py-2 transition-colors text-xs ${
              activeTab === "friends"
                ? "bg-blue-600 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
            title="Danh sách bạn bè"
          >
            <Users size={16} />
            <span className="hidden sm:inline">Bạn bè</span>
          </button>
          <button
            onClick={() => setActiveTab("search")}
            className={`flex-1 flex items-center justify-center gap-1 py-2 transition-colors text-xs ${
              activeTab === "search"
                ? "bg-blue-600 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
            title="Tìm bạn bè"
          >
            <UserSearch size={16} />
            <span className="hidden sm:inline">Tìm</span>
          </button>
          <button
            onClick={() => setActiveTab("requests")}
            className={`flex-1 flex items-center justify-center gap-1 py-2 transition-colors text-xs relative ${
              activeTab === "requests"
                ? "bg-blue-600 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
            title="Lời mời kết bạn"
          >
            <Mail size={16} />
            <span className="hidden sm:inline">Lời mời</span>
            {requests.length > 0 && (
              <span className="absolute top-0.5 right-0.5 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                {requests.length}
              </span>
            )}
          </button>
        </div>
      )}
    </aside>
  );
}
