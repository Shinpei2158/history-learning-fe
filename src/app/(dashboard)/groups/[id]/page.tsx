"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Loader2,
  Check,
  X,
  Users,
  Hourglass,
  UserRound,
  Star,
  ChevronDown,
} from "lucide-react";

interface Student {
  _id: string;
  fullName: string;
  username: string;
  email: string;
}

interface Teacher {
  _id: string;
  fullName: string;
  username: string;
  email: string;
}

interface Member {
  _id: string;
  student: Student;
  joinedAt: string;
}

interface GroupDetail {
  _id: string;
  name: string;
  description?: string;
  inviteCode: string;
  teacherId: Teacher;
  membersCount: number;
}

export default function GroupDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [group, setGroup] = useState<GroupDetail | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [pending, setPending] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [actioning, setActioning] = useState<string | null>(null);

  const [showExamForm, setShowExamForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [examSession, setExamSession] = useState({
    title: "",
    bankId: "",
    groupId: id,
    isPublic: false,
    numChoice: 10,
    numEssay: 0,
    duration: 45,
    startTime: "",
    endTime: "",
    maxAttempts: 1,
    code: "",
    status: "active",
    instanceCount: 0,
  });
  const [banks, setBanks] = useState<any[]>([]);
  const [examSessions, setExamSessions] = useState<any[]>([]);
  const [availableExams, setAvailableExams] = useState<any[]>([]);

  useEffect(() => {
    if (!id) return;
    fetchGroupData();
  }, [id]);

  async function fetchGroupData() {
    try {
      setLoading(true);
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;

      const meRes = await axios.get(`${baseUrl}/api/auth/me`, {
        withCredentials: true,
      });
      const me = meRes.data;
      setUser(me);

      const [groupRes, membersRes] = await Promise.all([
        axios.get(`${baseUrl}/api/group/${id}`, { withCredentials: true }),
        axios.get(`${baseUrl}/api/group/${id}/members`, {
          withCredentials: true,
        }),
      ]);

      setGroup(groupRes.data);
      setMembers(membersRes.data.members || []);

      if (me.role === "teacher") {
        const pendingRes = await axios.get(
          `${baseUrl}/api/group/${id}/pending`,
          {
            withCredentials: true,
          }
        );
        setPending(pendingRes.data || []);
        await fetchExamSessions();
      } else {
        await fetchAvailableExams();
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "Không thể tải dữ liệu nhóm");
    } finally {
      setLoading(false);
    }
  }

  async function fetchAvailableExams() {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/exam/group/${id}/available`,
        { withCredentials: true }
      );
      setAvailableExams(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error("Không thể tải danh sách bài kiểm tra khả dụng");
    }
  }

  async function handleRequestAction(
    memberRecordId: string,
    action: "accept" | "reject"
  ) {
    try {
      setActioning(memberRecordId);
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/group/request/${memberRecordId}`,
        { action },
        { withCredentials: true }
      );

      toast.success(
        action === "accept" ? "Đã chấp nhận yêu cầu" : "Đã từ chối yêu cầu"
      );
      await fetchGroupData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Lỗi xử lý yêu cầu");
    } finally {
      setActioning(null);
    }
  }

  async function fetchExamBanks() {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/exam/me`,
        {
          withCredentials: true,
        }
      );
      setBanks(res.data);
    } catch {
      toast.error("Không thể tải danh sách kho đề");
    }
  }

  async function fetchExamSessions() {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/exam/group/${id}`,
        { withCredentials: true }
      );
      setExamSessions(res.data || []);
      console.log(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Không thể tải danh sách bài kiểm tra");
    }
  }

  async function handleCreateExam() {
    if (!examSession.bankId) return toast.error("Vui lòng chọn kho đề");
    try {
      setCreating(true);
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/exam/create-session`,
        examSession,
        {
          withCredentials: true,
        }
      );
      toast.success(`Đã tạo ${res.data.instanceCount.length} đề thi`);
      setShowExamForm(false);
      fetchExamSessions();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể tạo đề thi");
    } finally {
      setCreating(false);
    }
  }

  async function handleStartExam(sessionId: string) {
    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/exam/exam-sessions/${sessionId}/start`,
        {},
        { withCredentials: true }
      );
      toast.success("Bắt đầu làm bài thi");
      router.push(`/exam/student/${res.data.attemptId}`); // chuyển sang trang làm bài
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Không thể bắt đầu bài thi");
    }
  }

  if (loading)
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="animate-spin text-blue-500" size={36} />
      </div>
    );

  if (!group)
    return (
      <p className="text-center text-gray-500 py-10">
        Không tìm thấy nhóm hoặc bạn không có quyền truy cập.
      </p>
    );

  return (
    <div className="p-6 space-y-6">
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-8 text-white shadow-lg">
        <h1 className="text-3xl font-bold mb-2">{group.name}</h1>
        {group.description && (
          <p className="text-blue-100 mb-4">{group.description}</p>
        )}
        <div className="flex items-center gap-4 text-sm">
          <span className="bg-white/20 px-3 py-1 rounded-full">
            Mã mời:{" "}
            <span className="font-mono font-semibold">{group.inviteCode}</span>
          </span>
          <span className="bg-white/20 px-3 py-1 rounded-full">
            {members.length} thành viên
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Teacher info and exam management */}
        <div className="lg:col-span-1 space-y-6">
          {/* Teacher info */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-800 mb-4">
              <UserRound className="text-indigo-500" size={20} /> Giáo viên
            </h2>
            <div className="space-y-2">
              <p className="font-medium text-gray-900">
                {group.teacherId?.fullName}
              </p>
              <p className="text-sm text-gray-500">{group.teacherId?.email}</p>
            </div>
          </div>

          {user.role === "teacher" && (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <button
                onClick={() => {
                  setShowExamForm(!showExamForm);
                  if (!showExamForm) fetchExamBanks();
                }}
                className="w-full p-6 flex items-center justify-between hover:bg-blue-50 transition-colors"
              >
                <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-800">
                  <Star className="text-blue-500" size={20} /> Quản lý đề thi
                </h2>
                <ChevronDown
                  size={20}
                  className={`text-gray-500 transition-transform ${
                    showExamForm ? "rotate-180" : ""
                  }`}
                />
              </button>

              {showExamForm && (
                <div className="border-t border-gray-200 p-6 bg-blue-50 space-y-4">
                  <label className="block">
                    <span className="text-gray-700 text-sm font-medium">
                      Kho đề
                    </span>
                    <select
                      value={examSession.bankId}
                      onChange={(e) =>
                        setExamSession({
                          ...examSession,
                          bankId: e.target.value,
                        })
                      }
                      className="w-full border border-blue-200 rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">-- Chọn kho đề --</option>
                      {banks.map((b) => (
                        <option key={b._id} value={b._id}>
                          {b.title} - ({b.totalQuestions} câu hỏi)
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-gray-700 text-sm font-medium">
                      Tên bài kiểm tra
                    </span>
                    <input
                      type="text"
                      placeholder="Nhập tên bài kiểm tra"
                      value={examSession.title}
                      onChange={(e) =>
                        setExamSession({
                          ...examSession,
                          title: e.target.value,
                        })
                      }
                      className="w-full border border-blue-200 rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label>
                      <span className="text-gray-700 text-sm font-medium">
                        Số lượng đề
                      </span>
                      <input
                        type="number"
                        min="1"
                        value={examSession.instanceCount}
                        onChange={(e) =>
                          setExamSession({
                            ...examSession,
                            instanceCount: +e.target.value,
                          })
                        }
                        className="w-full border border-blue-200 rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </label>

                    <label>
                      <span className="text-gray-700 text-sm font-medium">
                        Thời lượng (phút)
                      </span>
                      <input
                        type="number"
                        min="1"
                        value={examSession.duration}
                        onChange={(e) =>
                          setExamSession({
                            ...examSession,
                            duration: +e.target.value,
                          })
                        }
                        className="w-full border border-blue-200 rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <label>
                      <span className="text-gray-700 text-sm font-medium">
                        Câu trắc nghiệm
                      </span>
                      <input
                        type="number"
                        min="0"
                        value={examSession.numChoice}
                        onChange={(e) =>
                          setExamSession({
                            ...examSession,
                            numChoice: +e.target.value,
                          })
                        }
                        className="w-full border border-blue-200 rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-gray-700 text-sm font-medium">
                      Mã code (tùy chọn)
                    </span>
                    <input
                      type="text"
                      placeholder="Bỏ trống nếu không cần mã"
                      value={examSession.code}
                      onChange={(e) =>
                        setExamSession({ ...examSession, code: e.target.value })
                      }
                      className="w-full border border-blue-200 rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </label>

                  <label>
                    <span className="text-gray-700 text-sm font-medium">
                      Số lần làm tối đa
                    </span>
                    <input
                      type="number"
                      min="1"
                      value={examSession.maxAttempts}
                      onChange={(e) =>
                        setExamSession({
                          ...examSession,
                          maxAttempts: +e.target.value,
                        })
                      }
                      className="w-full border border-blue-200 rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label>
                      <span className="text-gray-700 text-sm font-medium">
                        Thời gian mở
                      </span>
                      <input
                        type="datetime-local"
                        value={examSession.startTime}
                        onChange={(e) =>
                          setExamSession({
                            ...examSession,
                            startTime: e.target.value,
                          })
                        }
                        className="w-full border border-blue-200 rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </label>

                    <label>
                      <span className="text-gray-700 text-sm font-medium">
                        Thời gian đóng
                      </span>
                      <input
                        type="datetime-local"
                        value={examSession.endTime}
                        onChange={(e) =>
                          setExamSession({
                            ...examSession,
                            endTime: e.target.value,
                          })
                        }
                        className="w-full border border-blue-200 rounded-lg px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </label>
                  </div>

                  <button
                    onClick={handleCreateExam}
                    disabled={creating}
                    className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-2 rounded-lg hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
                  >
                    {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                    Tạo đề thi
                  </button>
                </div>
              )}
            </div>
          )}

          {user.role === "student" && (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-800 mb-4">
                <Star className="text-yellow-500" size={20} /> Bài kiểm tra khả
                dụng
              </h2>

              {availableExams.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Hiện chưa có bài kiểm tra nào đang mở.
                </p>
              ) : (
                <div className="space-y-3">
                  {availableExams.map((exam) => (
                    <div
                      key={exam._id}
                      className="p-4 border border-gray-200 rounded-xl bg-gray-50 hover:bg-blue-50 transition-colors"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="font-semibold text-gray-800">
                            {exam.title || "(Không có tiêu đề)"}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {exam.bankId?.title} - {exam.bankId?.grade}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {exam.duration} phút | {exam.numChoice} câu
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {exam.maxAttempts} lần làm bài
                          </p>
                        </div>

                        <button
                          onClick={() => handleStartExam(exam._id)}
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                        >
                          Làm bài
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right column - Members and pending requests */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-800 mb-4">
              <Users className="text-blue-500" size={20} /> Thành viên (
              {members.length})
            </h2>

            {members.length === 0 ? (
              <p className="text-gray-500 text-sm">Chưa có học sinh nào.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {members.map((m) => (
                  <div
                    key={m._id}
                    className="p-3 bg-gray-50 rounded-lg hover:bg-blue-50 transition-colors border border-gray-200"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 flex items-center gap-2">
                          {m.student.fullName}
                          {m.student._id === group.teacherId._id && (
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          )}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Tham gia:{" "}
                          {m.joinedAt
                            ? new Date(m.joinedAt).toLocaleDateString("vi-VN")
                            : "--"}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {user.role === "teacher" && (
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-800 mb-4">
                <Hourglass className="text-amber-500" size={20} /> Yêu cầu chờ
                duyệt ({pending.length})
              </h2>

              {pending.length === 0 ? (
                <p className="text-gray-500 text-sm">Không có yêu cầu nào.</p>
              ) : (
                <div className="space-y-3">
                  {pending.map((p) => (
                    <div
                      key={p._id}
                      className="p-4 bg-amber-50 rounded-lg border border-amber-200 flex justify-between items-center"
                    >
                      <div>
                        <p className="font-medium text-gray-900">
                          {p.student.fullName}
                        </p>
                        <p className="text-sm text-gray-500">
                          {p.student.email}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleRequestAction(p._id, "accept")}
                          disabled={actioning === p._id}
                          className="bg-green-500 text-white p-2 rounded-lg hover:bg-green-600 disabled:opacity-50 transition-colors"
                        >
                          {actioning === p._id ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Check size={16} />
                          )}
                        </button>
                        <button
                          onClick={() => handleRequestAction(p._id, "reject")}
                          disabled={actioning === p._id}
                          className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 disabled:opacity-50 transition-colors"
                        >
                          {actioning === p._id ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <X size={16} />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      {user.role === "teacher" && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-800 mb-4">
            <Star className="text-yellow-500" size={20} /> Các bài kiểm tra đã
            tạo
          </h2>

          {examSessions.length === 0 ? (
            <p className="text-sm text-gray-500">Chưa có bài kiểm tra nào.</p>
          ) : (
            <div className="space-y-3">
              {examSessions.map((exam) => (
                <div
                  key={exam._id}
                  className="p-4 border border-gray-200 rounded-xl bg-gray-50 hover:bg-blue-50 transition-colors"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-gray-800">
                        {exam.title || "(Không có tiêu đề)"}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Kho đề: {exam.bankId?.title} – {exam.bankId?.grade}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {exam.instanceCount} đề | {exam.numChoice} câu |{" "}
                        {exam.duration} phút
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {exam.startTime} - {exam.endTime}
                      </p>
                      <p>{exam.maxAttempts} lần làm bài</p>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        exam.status === "active"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {exam.status === "active" ? "Đang mở" : "Đã đóng"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
