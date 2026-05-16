"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Check,
  Save,
  BookOpen,
  Brain,
  FileText,
  Clock,
  BarChart3,
} from "lucide-react";
import axios from "axios";
import { useUser } from "@/contexts/UserContext";
import AvatarWithFrame from "@/components/general/Avatar";
import FriendsSidebar from "@/components/general/FriendList";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const { user, setUser } = useUser();
  const [userItems, setUserItems] = useState<{ avatars: any[]; frames: any[] }>(
    {
      avatars: [],
      frames: [],
    }
  );

  const [selectedAvatar, setSelectedAvatar] = useState<any>(
    user?.avatar || null
  );
  const [selectedFrame, setSelectedFrame] = useState<any>(user?.frame || null);

  const [quizStats, setQuizStats] = useState({
    totalAttempts: 0,
    avgScore: 0,
    totalCorrect: 0,
    totalQuestions: 0,
    totalTime: 0,
    totalQuiz: 0,
  });
  const [lessonStats, setLessonStats] = useState({
    totalLessonsLearned: 0,
    totalAttempts: 0,
    averageScore: 0,
    totalTimeSpent: 0,
  });
  const [, setLoading] = useState(true);

  const handleSaveItems = async () => {
    try {
      setIsSaving(true);
      await axios.patch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/users/item`,
        {
          avatarId: selectedAvatar?._id,
          frameId: selectedFrame?._id,
        },
        { withCredentials: true }
      );
      setUser({
        ...user,
        avatar: selectedAvatar,
        frame: selectedFrame,
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch (err) {
      console.error(err);
      alert("Cập nhật thất bại!");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    const fetchUserItems = async () => {
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/users/item`,
          { withCredentials: true }
        );
        setUserItems({
          avatars: res.data.avatars.map((a: { name: any }) => ({
            ...a,
            url: `${process.env.NEXT_PUBLIC_API_URL}/avatars/${a.name}`,
          })),
          frames: res.data.frames.map((f: { name: any }) => ({
            ...f,
            url: `${process.env.NEXT_PUBLIC_API_URL}/frames/${f.name}`,
          })),
        });

        if (!selectedAvatar && res.data.avatars.length > 0)
          setSelectedAvatar(res.data.avatars[0]);
        if (!selectedFrame && res.data.frames.length > 0)
          setSelectedFrame(res.data.frames[0]);
      } catch (err) {
        console.error("Lỗi lấy danh sách avatar/frame:", err);
      }
    };
    fetchUserItems();
  }, [selectedAvatar, selectedFrame]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [quizRes, lessonRes] = await Promise.all([
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/statistic/quiz`, {
            withCredentials: true,
          }),
          axios.get(`${process.env.NEXT_PUBLIC_API_URL}/api/statistic/lesson`, {
            withCredentials: true,
          }),
        ]);
        setQuizStats(quizRes.data);
        setLessonStats(lessonRes.data);
      } catch (error) {
        console.error("Lỗi khi lấy thống kê:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleBuyItem = async (itemId: string, type: "avatar" | "frame") => {
    const confirmed = await new Promise<boolean>((resolve) => {
      toast((t) => (
        <div className="flex flex-col gap-2">
          <span>Xác nhận mua item này?</span>
          <div className="flex justify-end gap-2">
            <button
              className="px-2 py-1 bg-gray-200 rounded"
              onClick={() => {
                toast.dismiss(t.id);
                resolve(false);
              }}
            >
              Hủy
            </button>
            <button
              className="px-2 py-1 bg-primary text-white rounded"
              onClick={() => {
                toast.dismiss(t.id);
                resolve(true);
              }}
            >
              Xác nhận
            </button>
          </div>
        </div>
      ));
    });

    if (!confirmed) return;

    try {
      const res = await axios.patch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/users/buy-item`,
        { itemId, type },
        { withCredentials: true }
      );
      toast.success("Mua thành công!");
      setUser({ ...user, point: res.data.point });
      setUserItems((prev) => ({
        ...prev,
        [`${type}s`]: prev[`${type}s`].map((i) =>
          i._id === itemId ? { ...i, owned: true } : i
        ),
      }));
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Không thể mua item. Vui lòng thử lại!"
      );
    }
  };

  const accuracy =
    (quizStats?.totalQuestions ?? 0) > 0
      ? ((quizStats?.totalCorrect ?? 0) / (quizStats?.totalQuestions ?? 1)) *
        100
      : 0;

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours} giờ ${minutes} phút` : `${minutes} phút`;
  };

  return (
    <main>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <FriendsSidebar />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-6 mb-8">
          {/* Left: Avatar + Quick Stats */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            {/* Avatar Card - Compact */}
            <Card className="w-full h-52 bg-transparent border-none shadow-none flex flex-col">
              {/* Phần avatar + info */}
              <CardContent className="flex-1 flex items-center gap-6 px-6">
                {/* Avatar bên trái */}
                <AvatarWithFrame
                  avatar={selectedAvatar?.name || user?.avatar?.name}
                  frame={selectedFrame?.name || user?.frame?.name}
                  size={100}
                />

                {/* Thông tin user bên phải */}
                <div className="flex flex-col justify-center">
                  <h1 className="text-2xl font-bold text-foreground">
                    {user?.fullName}
                  </h1>
                  <p className="text-sm text-muted-foreground">{user?.email}</p>
                </div>
              </CardContent>

              {/* Thanh EXP */}
              <div className="px-6 pb-4">
                <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 rounded-full transition-all"
                    style={{
                      width: `${Math.min((user?.exp ?? 0) / 2000, 1) * 100}%`,
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1 text-center">
                  EXP: {user?.exp ?? 0} / 2000
                </p>
              </div>
            </Card>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {/* Lessons Card */}
              <Card className="border-border hover:shadow-lg transition-all duration-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Bài học hoàn thành
                    </CardTitle>
                    <div className="p-2 bg-blue-100 dark:bg-blue-950 rounded-lg">
                      <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">
                    {lessonStats.totalLessonsLearned}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Tiếp tục học tập
                  </p>
                </CardContent>
              </Card>

              {/* Quizzes Card */}
              <Card className="border-border hover:shadow-lg transition-all duration-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Quiz hoàn thành
                    </CardTitle>
                    <div className="p-2 bg-purple-100 dark:bg-purple-950 rounded-lg">
                      <Brain className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">
                    {quizStats.totalQuiz}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Kiểm tra kiến thức
                  </p>
                </CardContent>
              </Card>

              {/* Exams Card */}
              <Card className="border-border hover:shadow-lg transition-all duration-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Bài thi hoàn thành
                    </CardTitle>
                    <div className="p-2 bg-orange-100 dark:bg-orange-950 rounded-lg">
                      <FileText className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">0</div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Đánh giá toàn diện
                  </p>
                </CardContent>
              </Card>

              {/* Study Hours Card */}
              <Card className="border-border hover:shadow-lg transition-all duration-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Giờ học tập
                    </CardTitle>
                    <div className="p-2 bg-green-100 dark:bg-green-950 rounded-lg">
                      <Clock className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">
                    {formatTime(
                      quizStats.totalTime + lessonStats.totalTimeSpent
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Tổng thời gian
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right: Avatar & Frame Selectors */}
          <div className="flex flex-col gap-6 lg:col-span-2">
            {/* Avatar Selector */}
            <Card className="border-border shadow-sm h-fit">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  Chọn Avatar
                  <span className="text-xs font-normal text-muted-foreground">
                    ({userItems.avatars.filter((a) => a.owned).length})
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-2 max-h-60 overflow-y-auto pr-2">
                  {userItems.avatars.map((a) => (
                    <div key={a._id} className="relative group">
                      <button
                        disabled={!a.owned}
                        onClick={() => a.owned && setSelectedAvatar(a)}
                        className={`relative w-full aspect-square transition-all duration-200 rounded-lg overflow-hidden border-2 ${
                          selectedAvatar?._id === a._id
                            ? "border-primary ring-2 ring-primary"
                            : "border-transparent hover:border-primary/50"
                        } ${
                          !a.owned
                            ? "opacity-40 cursor-not-allowed"
                            : "cursor-pointer"
                        }`}
                        title={
                          a.owned
                            ? "Đã sở hữu"
                            : `${a.price > 0 ? a.price + " điểm" : "Miễn phí"}`
                        }
                      >
                        <img
                          src={a.url || "/placeholder.svg"}
                          alt={a.name}
                          className="w-full h-full object-cover"
                        />
                        {selectedAvatar?._id === a._id && (
                          <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                            <Check className="w-3 h-3 text-primary" />
                          </div>
                        )}
                      </button>

                      {!a.owned && (
                        <button
                          onClick={() => handleBuyItem(a._id, "avatar")}
                          className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity text-xs text-white font-medium rounded-lg"
                        >
                          <span>Mua</span>
                          {a.price > 0 && (
                            <span className="text-[10px] mt-1">
                              {a.price} điểm
                            </span>
                          )}
                          {a.price === 0 && (
                            <span className="text-[10px] mt-1">Miễn phí</span>
                          )}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Frame Selector */}
            <Card className="border-border shadow-sm h-fit">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  Chọn Frame
                  <span className="text-xs font-normal text-muted-foreground">
                    ({userItems.frames.filter((f) => f.owned).length})
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-2 max-h-60 overflow-y-auto pr-2">
                  {userItems.frames.map((f) => (
                    <div key={f._id} className="relative group">
                      <button
                        disabled={!f.owned}
                        onClick={() => f.owned && setSelectedFrame(f)}
                        className={`relative w-full aspect-square transition-all duration-200 rounded-lg overflow-hidden border-2 ${
                          selectedFrame?._id === f._id
                            ? "border-primary ring-2 ring-primary"
                            : "border-transparent hover:border-primary/50"
                        } ${
                          !f.owned
                            ? "opacity-40 cursor-not-allowed"
                            : "cursor-pointer"
                        }`}
                        title={
                          f.owned
                            ? "Đã sở hữu"
                            : `${f.price > 0 ? f.price + " điểm" : "Miễn phí"}`
                        }
                      >
                        <img
                          src={f.url || "/placeholder.svg"}
                          alt={f.name}
                          className="w-full h-full object-cover"
                        />
                        {selectedFrame?._id === f._id && (
                          <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                            <Check className="w-3 h-3 text-primary" />
                          </div>
                        )}
                      </button>

                      {!f.owned && (
                        <button
                          onClick={() => handleBuyItem(f._id, "frame")}
                          className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity text-xs text-white font-medium rounded-lg"
                        >
                          <span>Mua</span>
                          {f.price > 0 && (
                            <span className="text-[10px] mt-1">
                              {f.price} điểm
                            </span>
                          )}
                          {f.price === 0 && (
                            <span className="text-[10px] mt-1">Miễn phí</span>
                          )}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Save Button */}
            <Button
              onClick={handleSaveItems}
              disabled={isSaving}
              size="lg"
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center gap-2"
            >
              {saveSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Đã lưu</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Lưu thay đổi</span>
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Quiz Performance */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Hiệu suất Quiz
              </CardTitle>
              <CardDescription>
                Thống kê chi tiết về các lần làm quiz
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg border border-border">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Tổng lần làm quiz
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Số lần thực hiện
                    </p>
                  </div>
                  <div className="text-xl font-bold text-primary">
                    {quizStats.totalAttempts}
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-muted rounded-lg border border-border">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Độ chính xác
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Tỷ lệ trả lời đúng
                    </p>
                  </div>
                  <div className="text-xl font-bold text-green-600 dark:text-green-400">
                    {accuracy.toFixed(1)}%
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-muted rounded-lg border border-border">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Tổng thời gian
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Thời gian tích lũy
                    </p>
                  </div>
                  <div className="text-xl font-bold text-primary">
                    {formatTime(quizStats.totalTime)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lesson Performance */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Hiệu suất Bài học
              </CardTitle>
              <CardDescription>
                Thống kê chi tiết về các lần học
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg border border-border">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Tổng số lần học
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Số lần thực hiện
                    </p>
                  </div>
                  <div className="text-xl font-bold text-primary">
                    {lessonStats.totalAttempts}
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-muted rounded-lg border border-border">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Điểm trung bình
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Điểm của các lần học
                    </p>
                  </div>
                  <div className="text-xl font-bold text-green-600 dark:text-green-400">
                    {lessonStats.averageScore}
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-muted rounded-lg border border-border">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Tổng thời gian học
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Thời gian của tất cả
                    </p>
                  </div>
                  <div className="text-xl font-bold text-green-600 dark:text-green-400">
                    {formatTime(lessonStats.totalTimeSpent)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
