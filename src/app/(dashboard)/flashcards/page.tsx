"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import {
  Heart,
  Search,
  Grid3x3,
  List,
  BookOpen,
  User,
  Layers,
} from "lucide-react";
import MyFlashcardsSidebar from "@/components/general/MyFlashcardSidebar";
import LikedFlashcardsSidebar from "@/components/general/LikeFlashcardSidebar";
import { useUser } from "@/contexts/UserContext";

enum Grade {
  GRADE_6 = "grade_6",
  GRADE_7 = "grade_7",
  GRADE_8 = "grade_8",
  GRADE_9 = "grade_9",
  GENERAL = "general",
}

interface Question {
  order: number;
  question: string;
  options: string[];
  answer: number[];
}

interface Flashcard {
  _id: string;
  userId: {
    _id: string;
    username: string;
    role: string;
    avatar?: string;
  };
  title: string;
  description: string;
  grade: Grade;
  questions: Question[];
  createdAt: string;
  likeCount: number;
  isLiked: boolean;
}

export default function FlashcardsPage() {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [myFlashcards, setMyFlashcards] = useState<Flashcard[]>([]);
  const [likedFlashcards, setLikedFlashcards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGrade, setSelectedGrade] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const { user } = useUser();

  const fetchFlashcards = async (grade?: string) => {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/flashcards`,
        {
          params: grade ? { grade } : {},
          withCredentials: true,
        }
      );

      const baseFlashcards: Flashcard[] = res.data;

      const enriched = await Promise.all(
        baseFlashcards.map(async (fc) => {
          try {
            const [likeRes, isLikedRes] = await Promise.all([
              axios.get(
                `${process.env.NEXT_PUBLIC_API_URL}/api/flashcards/${fc._id}/like-count`,
                { withCredentials: true }
              ),
              axios.get(
                `${process.env.NEXT_PUBLIC_API_URL}/api/flashcards/${fc._id}/is-liked`,
                { withCredentials: true }
              ),
            ]);

            return {
              ...fc,
              likeCount: likeRes.data.likeCount ?? 0,
              isLiked: isLikedRes.data ?? false,
            };
          } catch {
            return { ...fc, likeCount: 0, isLiked: false };
          }
        })
      );

      setFlashcards(enriched);
    } catch (err) {
      console.error("Lấy flashcard lỗi:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyFlashcards = async () => {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/flashcards/me`,
        { withCredentials: true }
      );
      setMyFlashcards(res.data);
    } catch (err) {
      console.error("Lấy flashcard của tôi lỗi:", err);
    }
  };

  const fetchLikedFlashcards = async () => {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/flashcards/me/likes`,
        { withCredentials: true }
      );
      setLikedFlashcards(res.data);
    } catch (err) {
      console.error("Lấy flashcard đã like lỗi:", err);
    }
  };

  useEffect(() => {
    fetchFlashcards(selectedGrade || undefined);
    fetchMyFlashcards();
    fetchLikedFlashcards();
  }, [selectedGrade]);

  const handleToggleLike = async (flashcardId: string) => {
    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/flashcards/${flashcardId}/like`,
        {},
        { withCredentials: true }
      );

      const { liked, likeCount } = res.data;

      setFlashcards((prev) =>
        prev.map((fc) =>
          fc._id === flashcardId ? { ...fc, isLiked: liked, likeCount } : fc
        )
      );

      if (liked) {
        const likedFc = flashcards.find((f) => f._id === flashcardId);
        if (likedFc) {
          setLikedFlashcards((prev) => [
            { ...likedFc, isLiked: true, likeCount },
            ...prev,
          ]);
        }
      } else {
        setLikedFlashcards((prev) => prev.filter((f) => f._id !== flashcardId));
      }
    } catch (err) {
      console.error("Lỗi toggle like:", err);
      alert("Có lỗi khi like/unlike flashcard");
    }
  };

  const filteredFlashcards = flashcards.filter(
    (fc) =>
      fc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fc.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      fc.userId.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getGradeLabel = (grade: Grade) => {
    if (grade === Grade.GENERAL) return "Chung";
    return `Lớp ${grade.replace("grade_", "")}`;
  };

  return (
    <div>
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">THẺ GHI NHỚ</h1>
          <p className="text-gray-600 italic">
            Học tập và ôn luyện với các bộ thẻ học đa dạng được học sinh và giáo
            viên cung cấp
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-4">
                <div className="relative flex-1 w-full">
                  <Search
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    size={20}
                  />
                  <input
                    type="text"
                    placeholder="Tìm kiếm theo tiêu đề, mô tả, hoặc tác giả..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>

                <div className="flex gap-2 bg-gray-100 rounded-xl p-1">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2.5 rounded-lg transition-all ${
                      viewMode === "grid"
                        ? "bg-white text-blue-600 shadow-sm"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    <Grid3x3 size={20} />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-2.5 rounded-lg transition-all ${
                      viewMode === "list"
                        ? "bg-white text-blue-600 shadow-sm"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    <List size={20} />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-medium text-gray-700">
                  Lọc theo lớp:
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedGrade("")}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedGrade === ""
                        ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    Tất cả
                  </button>
                  {Object.values(Grade).map((grade) => (
                    <button
                      key={grade}
                      onClick={() => setSelectedGrade(grade)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        selectedGrade === grade
                          ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {getGradeLabel(grade)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 text-sm text-gray-600">
                <span className="font-medium">{filteredFlashcards.length}</span>{" "}
                flashcards
                {searchQuery && (
                  <span className="text-blue-600 ml-2">
                    - Kết quả tìm kiếm cho {` "${searchQuery}" `}{" "}
                  </span>
                )}
              </div>
            </div>

            {loading ? (
              <div className="text-center py-20">
                <div className="inline-block w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="mt-4 text-gray-600">Đang tải...</p>
              </div>
            ) : filteredFlashcards.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl shadow-lg">
                <BookOpen className="mx-auto text-gray-300 mb-4" size={64} />
                <p className="text-gray-500 text-lg">
                  {searchQuery
                    ? "Không tìm thấy flashcard phù hợp"
                    : "Chưa có flashcard nào"}
                </p>
              </div>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredFlashcards.map((fc) => (
                  <Link
                    key={fc._id}
                    href={`/flashcards/${fc._id}`}
                    className="group"
                  >
                    <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 h-full flex flex-col">
                      <div className="h-2 bg-gradient-to-r from-blue-500 to-cyan-500"></div>

                      <div className="p-6 flex-1 flex flex-col">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1 min-w-0 mr-3">
                            <h2 className="font-bold text-xl text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                              {fc.title}
                            </h2>
                          </div>

                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              handleToggleLike(fc._id);
                            }}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition-all"
                          >
                            <Heart
                              className={`w-5 h-5 transition-colors ${
                                fc.isLiked
                                  ? "fill-red-500 text-red-500"
                                  : "text-gray-400"
                              }`}
                            />
                            <span
                              className={`text-sm font-medium ${
                                fc.isLiked ? "text-red-500" : "text-gray-500"
                              }`}
                            >
                              {fc.likeCount ?? 0}
                            </span>
                          </button>
                        </div>

                        {fc.description && (
                          <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                            {fc.description}
                          </p>
                        )}

                        <div className="mt-auto space-y-3">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <User size={16} className="text-blue-600" />
                            <span>{fc.userId.username}</span>
                            {fc.userId.role && (
                              <span
                                className={`px-2 py-0.5 rounded-md text-xs font-medium text-white ${
                                  fc.userId.role === "teacher"
                                    ? "bg-green-600"
                                    : "bg-blue-600"
                                }`}
                              >
                                {fc.userId.role === "teacher"
                                  ? "Giáo viên"
                                  : "Học sinh"}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg text-sm font-medium text-blue-600">
                              <Layers size={14} />
                              {getGradeLabel(fc.grade)}
                            </span>
                            <span className="text-sm text-gray-500 flex items-center gap-1.5">
                              <BookOpen size={14} />
                              {fc.questions.length} câu
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredFlashcards.map((fc) => (
                  <Link
                    key={fc._id}
                    href={`/flashcards/${fc._id}`}
                    className="group block"
                  >
                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl hover:border-blue-200 transition-all duration-300">
                      <div className="flex gap-4 items-start">
                        <div className="flex-1 min-w-0">
                          <h2 className="font-bold text-xl text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                            {fc.title}
                          </h2>

                          {fc.description && (
                            <p className="text-sm text-gray-600 mb-3 line-clamp-1">
                              {fc.description}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-4">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <User size={16} className="text-blue-600" />
                              <span>{fc.userId.username}</span>
                            </div>

                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg text-sm font-medium text-blue-600">
                              <Layers size={14} />
                              {getGradeLabel(fc.grade)}
                            </span>

                            <span className="text-sm text-gray-500 flex items-center gap-1.5">
                              <BookOpen size={14} />
                              {fc.questions.length} câu hỏi
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            handleToggleLike(fc._id);
                          }}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-gray-100 transition-all flex-shrink-0"
                        >
                          <Heart
                            className={`w-5 h-5 transition-colors ${
                              fc.isLiked
                                ? "fill-red-500 text-red-500"
                                : "text-gray-400"
                            }`}
                          />
                          <span
                            className={`text-sm font-medium ${
                              fc.isLiked ? "text-red-500" : "text-gray-500"
                            }`}
                          >
                            {fc.likeCount ?? 0}
                          </span>
                        </button>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-2 space-y-6">
            {user?.role === "teacher" && (
              <MyFlashcardsSidebar
                myFlashcards={myFlashcards}
                onDelete={(id) => {
                  setMyFlashcards((prev) => prev.filter((f) => f._id !== id));
                  setFlashcards((prev) => prev.filter((f) => f._id !== id));
                  setLikedFlashcards((prev) =>
                    prev.filter((f) => f._id !== id)
                  );
                }}
                showCreateButton={true}
              />
            )}
            <LikedFlashcardsSidebar likedFlashcards={likedFlashcards} />
          </div>
        </div>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
}
