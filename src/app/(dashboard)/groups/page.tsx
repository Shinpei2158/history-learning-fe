"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Users, Plus, Loader2, Search, Copy, X } from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";

interface Group {
  _id: string;
  name: string;
  description?: string;
  inviteCode?: string;
  teacher?: { _id: string; fullName: string; username: string; avatar: string };
  membersCount?: number;
  isActive: boolean;
}

interface UserInfo {
  _id: string;
  fullName: string;
  role: "teacher" | "student";
}

export default function GroupsPage() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: "", description: "" });
  const [inviteCode, setInviteCode] = useState("");
  const [pendingGroups, setPendingGroups] = useState<Group[]>([]);
  const [confirmCancel, setConfirmCancel] = useState<string | null>(null);

  useEffect(() => {
    fetchUser();
  }, []);

  async function fetchUser() {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`,
        {
          withCredentials: true,
        }
      );
      setUser(res.data);
      await fetchGroups();
      await fetchPendingGroups();
    } catch (err) {
      console.error(err);
      toast.error("Không lấy được thông tin user");
      setLoading(false);
    }
  }

  async function fetchGroups() {
    try {
      setLoading(true);
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/group`,
        { withCredentials: true }
      );
      setGroups(res.data);
      console.log("group: ", res.data);
    } catch (err) {
      console.error(err);
      toast.error("Không thể tải danh sách nhóm");
    } finally {
      setLoading(false);
    }
  }

  async function fetchPendingGroups() {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/group/pending`,
        { withCredentials: true }
      );
      setPendingGroups(res.data);
      console.log(res.data);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleCreateGroup() {
    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/group`,
        newGroup,
        { withCredentials: true }
      );
      toast.success("Tạo nhóm thành công!");
      setGroups((prev) => [res.data, ...prev]);
      setShowCreateForm(false);
      setNewGroup({ name: "", description: "" });
      fetchGroups();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Lỗi khi tạo nhóm");
    }
  }

  async function handleJoinGroup() {
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/group/join`,
        { inviteCode },
        { withCredentials: true }
      );
      toast.success("Gửi yêu cầu tham gia thành công!");
      setShowJoinForm(false);
      setInviteCode("");
      await fetchGroups();
      await fetchPendingGroups();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Lỗi khi tham gia nhóm");
    }
  }

  async function handleCancelRequestGroup(groupId: string) {
    try {
      const res = await axios.delete(
        `${process.env.NEXT_PUBLIC_API_URL}/api/group/${groupId}/leave`,
        {
          withCredentials: true,
        }
      );
      toast.success(res.data.message);
      await fetchGroups();
      await fetchPendingGroups();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể rời nhóm");
    }
  }

  const filteredGroups = groups.filter((g) =>
    g.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="pt-6 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">NHÓM HỌC</h1>
          <p className="text-gray-600 italic">
            Tham gia các nhóm học để tăng tương tác và độ hiểu biết
          </p>
        </div>

        <button
          onClick={() => {
            if (user?.role === "teacher") {
              setShowCreateForm(!showCreateForm);
              setShowJoinForm(false);
            } else {
              setShowJoinForm(!showJoinForm);
              setShowCreateForm(false);
            }
          }}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-5 py-3 rounded-xl hover:shadow-lg transition-all duration-300 group"
        >
          <Plus
            size={20}
            className="group-hover:rotate-90 transition-transform duration-300"
          />
          {user?.role === "teacher" ? "Tạo nhóm" : "Tham gia nhóm"}
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-3 w-full shadow-sm hover:shadow-md transition-shadow">
        <Search size={18} className="text-gray-400" />
        <input
          type="text"
          placeholder="Tìm kiếm nhóm..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full outline-none text-sm text-gray-700 placeholder-gray-400"
        />
      </div>

      {(showCreateForm || showJoinForm) && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-lg animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              {showCreateForm ? "Tạo nhóm mới" : "Tham gia nhóm"}
            </h2>
            <button
              onClick={() => {
                setShowCreateForm(false);
                setShowJoinForm(false);
              }}
              className="text-gray-400 hover:text-gray-600 transition"
            >
              <X size={20} />
            </button>
          </div>

          {showCreateForm ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tên nhóm
                </label>
                <input
                  type="text"
                  placeholder="Nhập tên nhóm..."
                  value={newGroup.name}
                  onChange={(e) =>
                    setNewGroup({ ...newGroup, name: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mô tả (tuỳ chọn)
                </label>
                <textarea
                  placeholder="Nhập mô tả nhóm..."
                  value={newGroup.description}
                  onChange={(e) =>
                    setNewGroup({ ...newGroup, description: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition"
                >
                  Hủy
                </button>
                <button
                  onClick={handleCreateGroup}
                  className="px-6 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:shadow-lg transition-all"
                >
                  Tạo nhóm
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mã mời
                </label>
                <input
                  type="text"
                  placeholder="Nhập mã mời..."
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowJoinForm(false)}
                  className="px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition"
                >
                  Hủy
                </button>
                <button
                  onClick={handleJoinGroup}
                  className="px-6 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:shadow-lg transition-all"
                >
                  Tham gia
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Groups List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-blue-500" size={32} />
        </div>
      ) : filteredGroups.length === 0 ? (
        <div className="text-center py-16">
          <Users className="mx-auto text-gray-300 mb-4" size={48} />
          <p className="text-gray-500 text-lg">Không có nhóm nào.</p>
          <p className="text-gray-400 text-sm mt-1">
            {user?.role === "teacher"
              ? "Hãy tạo nhóm đầu tiên của bạn"
              : "Hãy tham gia một nhóm để bắt đầu"}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGroups.map((g) => (
            <Link
              key={g._id}
              href={`/groups/${g._id}`}
              className="group relative bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 h-80 flex flex-col"
            >
              <div className="absolute top-0 left-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-500 w-0 group-hover:w-full transition-all duration-500"></div>

              <div className="p-6 flex-1 flex flex-col">
                {/* Header */}
                <div className="mb-4">
                  <h3 className="font-bold text-lg text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                    {g.name}
                  </h3>
                </div>

                {/* Description - Fixed height */}
                <div className="flex-1 mb-4">
                  {g.description ? (
                    <p className="text-sm text-gray-600 line-clamp-3">
                      {g.description}
                    </p>
                  ) : (
                    <p className="text-sm text-gray-400 italic">
                      Không có mô tả
                    </p>
                  )}
                </div>

                {/* Info Section */}
                <div className="space-y-2 mb-4 pt-4 border-t border-gray-100">
                  {g.teacher && (
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold">
                        {g.teacher.fullName.charAt(0)}
                      </div>
                      <span className="font-medium">{g.teacher.fullName}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <Users size={14} className="text-blue-500" />
                    <span>{g.membersCount ?? 0} thành viên</span>
                  </div>
                </div>

                {/* Invite Code */}
                {g.inviteCode && (
                  <div className="flex items-center gap-2 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-lg px-3 py-2 group-hover:bg-blue-100 transition-colors">
                    <span className="text-xs font-mono font-semibold text-blue-700">
                      {g.inviteCode}
                    </span>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        navigator.clipboard.writeText(g.inviteCode!);
                        toast.success("Đã sao chép mã mời!");
                      }}
                      className="ml-auto text-blue-500 hover:text-blue-700 transition-colors"
                    >
                      <Copy size={14} />
                    </button>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}

      {pendingGroups.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-6 bg-gradient-to-b from-amber-500 to-orange-500 rounded-full"></div>
            <h2 className="text-lg font-semibold text-gray-900">
              Yêu cầu chờ duyệt
            </h2>
            <span className="ml-auto text-sm text-gray-500">
              ({pendingGroups.length})
            </span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {pendingGroups.map((g) => (
              <div
                key={g._id}
                className="group relative bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-amber-100 hover:border-amber-200"
              >
                <div className="absolute top-0 left-0 h-1 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 w-0 group-hover:w-full transition-all duration-500"></div>

                <div className="p-6 flex flex-col h-full">
                  {/* Header */}
                  <div className="mb-4">
                    <h3 className="font-bold text-lg text-gray-900 group-hover:text-amber-600 transition-colors line-clamp-2">
                      {g.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                      <span className="text-xs text-amber-600 font-medium">
                        Chờ duyệt
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="flex-1 mb-4">
                    {g.description ? (
                      <p className="text-sm text-gray-600 line-clamp-3">
                        {g.description}
                      </p>
                    ) : (
                      <p className="text-sm text-gray-400 italic">
                        Không có mô tả
                      </p>
                    )}
                  </div>

                  {/* Teacher Info */}
                  <div className="mb-4 pt-4 border-t border-amber-100">
                    {g.teacher && (
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-bold">
                          {g.teacher.fullName.charAt(0)}
                        </div>
                        <span className="font-medium">
                          {g.teacher.fullName}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Cancel Button */}
                  <button
                    onClick={() => setConfirmCancel(g._id)}
                    className="w-full px-4 py-2 bg-gradient-to-r from-red-50 to-rose-50 text-red-600 rounded-lg border border-red-200 hover:bg-red-100 hover:border-red-300 transition-all duration-300 text-sm font-medium group/btn"
                  >
                    <span className="flex items-center justify-center gap-2">
                      <X
                        size={16}
                        className="group-hover/btn:scale-110 transition-transform"
                      />
                      Hủy yêu cầu
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {confirmCancel && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="bg-gradient-to-r from-red-50 to-rose-50 border-b border-red-100 px-6 py-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Xác nhận hủy yêu cầu
              </h3>
            </div>

            {/* Content */}
            <div className="px-6 py-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                  <X className="text-red-600" size={24} />
                </div>
                <div>
                  <p className="text-gray-700 font-medium mb-1">
                    Bạn có chắc chắn không?
                  </p>
                  <p className="text-sm text-gray-600">
                    Hủy yêu cầu tham gia nhóm này. Bạn có thể gửi yêu cầu lại
                    sau.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end gap-3 rounded-b-2xl">
              <button
                onClick={() => setConfirmCancel(null)}
                className="px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors font-medium"
              >
                Giữ lại
              </button>
              <button
                onClick={async () => {
                  await handleCancelRequestGroup(confirmCancel);
                  setConfirmCancel(null);
                }}
                className="px-4 py-2 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-lg hover:shadow-lg transition-all font-medium"
              >
                Hủy yêu cầu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
