"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import {
  Trophy,
  ArrowLeft,
  Check,
  X,
  Star,
  RefreshCcw,
  BookOpen,
} from "lucide-react";
import { useUser } from "@/contexts/UserContext";

interface Question {
  _id: string;
  question: string;
  options: string[];
  answer: number[];
}

interface Flashcard {
  _id: string;
  title: string;
  type: "single" | "multiple";
  questions: Question[];
}

interface QuizAttempt {
  flashcardId: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  timeSpent?: number;
}

export default function QuizPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useUser();

  const [flashcard, setFlashcard] = useState<Flashcard | null>(null);
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [completed, setCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [, setCurrentQuestionIndex] = useState(0);

  const [startTime, setStartTime] = useState<number | null>(null);
  const [, setTimeSpent] = useState<number>(0);

  const progressKey = `quiz-progress-${user?._id}-${id}`;

  const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    withCredentials: true,
  });

  // Load bookmarks from localStorage
  useEffect(() => {
    if (id) {
      const saved = localStorage.getItem(`quiz-bookmarks-${id}`);
      if (saved) {
        setBookmarks(new Set(JSON.parse(saved)));
      }
    }
  }, [id]);

  useEffect(() => {
    if (!id) return;
    const saved = localStorage.getItem(progressKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      const now = Date.now();

      // Hạn sử dụng 6 tiếng (6 * 60 * 60 * 1000 ms)
      if (
        parsed.flashcardId === id &&
        now - parsed.savedAt < 6 * 60 * 60 * 1000
      ) {
        setAnswers(parsed.answers || {});
        setStartTime(parsed.startTime || Date.now());
        console.log("Khôi phục tiến trình quiz từ localStorage");
      } else {
        localStorage.removeItem(progressKey);
        console.log("Tiến trình quiz đã hết hạn, xóa cache");
      }
    } else {
      setStartTime(Date.now());
    }
  }, [id, progressKey]);

  useEffect(() => {
    if (!flashcard || !startTime) return;

    const saveProgress = () => {
      const data = {
        flashcardId: flashcard._id,
        answers,
        startTime,
        savedAt: Date.now(),
      };
      localStorage.setItem(progressKey, JSON.stringify(data));
      console.log(
        "Đã lưu tiến trình quiz vào localStorage (tự động 5 phút/lần)"
      );
    };

    // Auto-save mỗi 5 phút
    const interval = setInterval(saveProgress, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [answers, flashcard, progressKey, startTime]);

  // Save bookmarks to localStorage
  useEffect(() => {
    if (id) {
      localStorage.setItem(
        `quiz-bookmarks-${id}`,
        JSON.stringify([...bookmarks])
      );
    }
  }, [bookmarks, id]);

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        const res = await api.get(`/api/flashcards/${id}`);
        setFlashcard(res.data);
      } catch (err) {
        console.error("Lỗi khi lấy flashcard cho quiz:", err);
      }
    };
    fetchData();
  }, [api, id]);

  const handleSelect = (qId: string, index: number, isSingle: boolean) => {
    if (completed || !flashcard) return;

    setAnswers((prev) => {
      if (isSingle) {
        return { ...prev, [qId]: [index] };
      } else {
        const prevAns = prev[qId] || [];
        return {
          ...prev,
          [qId]: prevAns.includes(index)
            ? prevAns.filter((i) => i !== index)
            : [...prevAns, index],
        };
      }
    });
  };

  const toggleBookmark = (questionId: string) => {
    setBookmarks((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  const handleSubmit = async () => {
    if (!flashcard) return;

    // Tính thời gian làm bài (giây)
    const endTime = Date.now();
    const duration = Math.floor((endTime - (startTime ?? endTime)) / 1000);
    setTimeSpent(duration);

    // Tính số câu đúng
    let correct = 0;
    flashcard.questions.forEach((q) => {
      const userAns = [...(answers[q._id] || [])].sort();
      const correctAns = [...q.answer].sort();

      const isEqual =
        userAns.length === correctAns.length &&
        userAns.every((v, i) => v === correctAns[i]);
      if (isEqual) correct++;
    });

    // Tính điểm %
    const percent = Math.round((correct / flashcard.questions.length) * 100);
    setScore(percent);
    setCompleted(true);

    // Chuẩn bị dữ liệu gửi backend
    const attemptData: QuizAttempt = {
      flashcardId: flashcard._id,
      score: percent,
      correctCount: correct,
      totalQuestions: flashcard.questions.length,
      timeSpent: duration,
    };

    try {
      await api.post("/api/quiz-attempts", attemptData);
      localStorage.removeItem(`quiz-progress-${user?._id}-${id}`);
      console.log("Lưu kết quả quiz thành công");
    } catch (err: any) {
      console.error("Lỗi khi ghi nhận quiz:", err.response?.data || err);
    }
  };

  const handleReset = () => {
    setAnswers({});
    setCompleted(false);
    setScore(0);
    setCurrentQuestionIndex(0);
  };

  const scrollToQuestion = (index: number) => {
    setCurrentQuestionIndex(index);
    const element = document.getElementById(`question-${index}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (!flashcard) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-100">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-blue-700 font-medium">Đang tải quiz...</p>
        </div>
      </div>
    );
  }

  const getQuestionStatus = (questionId: string) => {
    if (completed) {
      const q = flashcard.questions.find((q) => q._id === questionId);
      if (!q) return "unanswered";

      const userAns = [...(answers[q._id] || [])].sort();
      const correctAns = [...q.answer].sort();

      const isCorrect =
        userAns.length === correctAns.length &&
        userAns.every((v, i) => v === correctAns[i]);
      return isCorrect ? "correct" : "incorrect";
    }

    return answers[questionId] && answers[questionId].length > 0
      ? "answered"
      : "unanswered";
  };

  const getStatusColor = (status: string, isBookmarked: boolean) => {
    if (isBookmarked) return "bg-yellow-400 border-yellow-500";
    if (status === "answered") return "bg-green-400 border-green-500";
    if (status === "correct") return "bg-green-500 border-green-600";
    if (status === "incorrect") return "bg-red-500 border-red-600";
    return "bg-gray-200 border-gray-300";
  };

  const gridCols = "grid-cols-5";

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-sky-400 rounded-full blur-3xl"></div>
      </div>

      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md shadow-sm border-b border-blue-100 px-6 py-5 sticky top-0 z-50">
        <div className="max-w-full mx-auto flex items-center gap-4">
          <button
            onClick={() => router.push(`/flashcards/${id}`)}
            className="p-2 hover:bg-blue-50 rounded-lg transition-all transform hover:scale-110"
          >
            <ArrowLeft className="w-6 h-6 text-blue-600" />
          </button>

          <div className="p-2 bg-gradient-to-br from-sky-500 to-emerald-600 rounded-lg shadow-md">
            <BookOpen className="w-6 h-6 text-white" />
          </div>

          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-sky-600 to-emerald-600 bg-clip-text text-transparent">
              Quiz: {flashcard.title}
            </h1>
          </div>

          {!completed && (
            <button
              onClick={handleSubmit}
              className="ml-auto bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-6 py-3 rounded-xl transition-all transform hover:scale-105 shadow-lg font-semibold"
            >
              Nộp bài
            </button>
          )}
        </div>
      </div>

      <div className="flex h-[calc(100vh-80px)] relative z-10">
        <div className="w-80 flex-shrink-0 border-r border-blue-100 bg-white/50 backdrop-blur-sm overflow-y-auto scrollbar-hide">
          <div className="p-6 sticky top-0 bg-white/90 backdrop-blur-md border-b border-blue-100 z-40 shadow-sm">
            <h3 className="font-bold text-lg text-gray-800 mb-2">
              Danh sách câu hỏi
            </h3>
            <p className="text-sm text-gray-600">
              {Object.keys(answers).length}/{flashcard.questions.length} câu
            </p>
          </div>

          <div className="p-6">
            <div className={`grid ${gridCols} gap-2`}>
              {flashcard.questions.map((q, idx) => {
                const status = getQuestionStatus(q._id);
                const isBookmarked = bookmarks.has(q._id);
                const statusColor = getStatusColor(status, isBookmarked);

                return (
                  <button
                    key={q._id}
                    onClick={() => scrollToQuestion(idx)}
                    className={`relative w-full aspect-square rounded-lg border-2 ${statusColor} text-white font-semibold transition-all transform hover:scale-110 shadow-md hover:shadow-lg flex items-center justify-center text-sm`}
                  >
                    {idx + 1}
                    {isBookmarked && (
                      <Star className="absolute -top-1 -right-1 w-3 h-3 fill-yellow-400 text-yellow-500" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-6 pt-6 border-t border-gray-200 space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-gray-200 border border-gray-300"></div>
                <span className="text-gray-600">Chưa trả lời</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-green-400 border border-green-500"></div>
                <span className="text-gray-600">Đã trả lời</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-yellow-400 border border-yellow-500"></div>
                <span className="text-gray-600">Đánh dấu</span>
              </div>
              {completed && (
                <>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-green-500 border border-green-600"></div>
                    <span className="text-gray-600">Đúng</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded bg-red-500 border border-red-600"></div>
                    <span className="text-gray-600">Sai</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <div className="max-w-4xl mx-auto px-8 py-8">
            {!completed ? (
              <div className="space-y-6">
                {flashcard.questions.map((q, idx) => {
                  const isBookmarked = bookmarks.has(q._id);
                  const correctCount = q.answer.length;
                  const isSingle = correctCount === 1;

                  return (
                    <div
                      key={q._id}
                      id={`question-${idx}`}
                      className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-blue-100 p-6 transition-all hover:shadow-xl"
                    >
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-emerald-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md flex-shrink-0">
                          {idx + 1}
                        </div>

                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-800 leading-tight">
                            {q.question}
                          </h3>
                          <p className="text-sm text-zinc-900 mt-1">
                            {isSingle
                              ? "Chọn 1 đáp án"
                              : `Chọn ${correctCount} đáp án`}
                          </p>
                        </div>

                        <button
                          onClick={() => toggleBookmark(q._id)}
                          className="p-2 hover:bg-yellow-50 rounded-lg transition-all transform hover:scale-110"
                          title={isBookmarked ? "Bỏ đánh dấu" : "Đánh dấu"}
                        >
                          <Star
                            className={`w-6 h-6 transition-all ${
                              isBookmarked
                                ? "fill-yellow-400 text-yellow-500"
                                : "text-gray-300 hover:text-yellow-400"
                            }`}
                          />
                        </button>
                      </div>

                      <div className="space-y-3">
                        {q.options.map((opt, optIdx) => {
                          const selected = answers[q._id] || [];
                          const isSelected = selected.includes(optIdx);

                          return (
                            <button
                              key={optIdx}
                              onClick={() =>
                                handleSelect(q._id, optIdx, isSingle)
                              }
                              className={`w-full text-left p-4 rounded-xl border-2 transition-all transform hover:scale-[1.02] ${
                                isSelected
                                  ? "bg-gradient-to-r from-sky-500 to-emerald-600 text-white border-sky-600 shadow-lg"
                                  : "bg-white hover:bg-gray-50 border-gray-200 hover:border-sky-300"
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <div
                                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                                    isSelected
                                      ? "border-sky-600 bg-sky-600"
                                      : "border-gray-300"
                                  }`}
                                >
                                  {isSelected &&
                                    (isSingle ? (
                                      <div className="w-2.5 h-2.5 rounded-full bg-white"></div>
                                    ) : (
                                      <svg
                                        className="w-3 h-3 text-white"
                                        viewBox="0 0 20 20"
                                        xmlns="http://www.w3.org/2000/svg"
                                      >
                                        <path
                                          fill="white"
                                          fillRule="evenodd"
                                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                          clipRule="evenodd"
                                        />
                                      </svg>
                                    ))}
                                </div>

                                <span className="font-semibold flex-shrink-0">
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>

                                <span
                                  className={
                                    isSelected ? "font-medium" : "text-gray-700"
                                  }
                                >
                                  {opt}
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-6">
                {/* Result Header */}
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-blue-100 p-8 text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Trophy className="w-12 h-12 text-white" />
                  </div>

                  <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-sky-600 to-emerald-600 bg-clip-text text-transparent">
                    Kết quả: {score}%
                  </h2>

                  <p className="text-gray-600 mb-6">
                    Bạn đã trả lời đúng{" "}
                    {
                      flashcard.questions.filter((q) => {
                        const userAns = [...(answers[q._id] || [])].sort();
                        const correctAns = [...q.answer].sort();

                        return (
                          userAns.length === correctAns.length &&
                          userAns.every((v, i) => v === correctAns[i])
                        );
                      }).length
                    }{" "}
                    / {flashcard.questions.length} câu
                  </p>

                  <div className="flex justify-center gap-4">
                    <button
                      onClick={handleReset}
                      className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white px-6 py-3 rounded-xl transition-all transform hover:scale-105 shadow-lg font-semibold flex items-center gap-2"
                    >
                      <RefreshCcw className="w-5 h-5" />
                      Làm lại
                    </button>

                    <button
                      onClick={() => router.push(`/flashcards/${id}`)}
                      className="bg-white hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-xl transition-all transform hover:scale-105 shadow-lg font-semibold border-2 border-gray-200"
                    >
                      Về Flashcard
                    </button>
                  </div>
                </div>

                {/* Detailed Results */}
                {flashcard.questions.map((q, idx) => {
                  const userAns = [...(answers[q._id] || [])].sort();
                  const correctAns = [...q.answer].sort();

                  const isCorrect =
                    userAns.length === correctAns.length &&
                    userAns.every((v, i) => v === correctAns[i]);

                  return (
                    <div
                      key={q._id}
                      id={`question-${idx}`}
                      className={`bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border-2 p-6 ${
                        isCorrect ? "border-green-400" : "border-red-400"
                      }`}
                    >
                      <div className="flex items-start gap-4 mb-4">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-md flex-shrink-0 ${
                            isCorrect
                              ? "bg-gradient-to-br from-green-500 to-emerald-600"
                              : "bg-gradient-to-br from-red-500 to-red-600"
                          }`}
                        >
                          {isCorrect ? (
                            <Check className="w-6 h-6" />
                          ) : (
                            <X className="w-6 h-6" />
                          )}
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-sm font-semibold text-gray-500">
                              Câu {idx + 1}
                            </span>
                            {isCorrect ? (
                              <span className="text-sm font-semibold text-green-600">
                                Đúng
                              </span>
                            ) : (
                              <span className="text-sm font-semibold text-red-600">
                                Sai
                              </span>
                            )}
                          </div>
                          <h3 className="text-lg font-semibold text-gray-800 leading-tight">
                            {q.question}
                          </h3>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {q.options.map((opt, optIdx) => {
                          const isCorrectOption = q.answer.includes(optIdx);
                          const isUserChoice = answers[q._id]?.includes(optIdx);

                          let bgClass = "bg-gray-50 border-gray-200";
                          let textClass = "text-gray-700";

                          if (isCorrectOption) {
                            bgClass =
                              "bg-gradient-to-r from-green-500 to-emerald-600 border-green-600";
                            textClass = "text-white font-medium";
                          } else if (isUserChoice && !isCorrectOption) {
                            bgClass =
                              "bg-gradient-to-r from-red-500 to-red-600 border-red-600";
                            textClass = "text-white font-medium";
                          }

                          return (
                            <div
                              key={optIdx}
                              className={`p-4 rounded-xl border-2 ${bgClass}`}
                            >
                              <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2">
                                  {isCorrectOption && (
                                    <Check className="w-5 h-5 text-white" />
                                  )}
                                  {isUserChoice && !isCorrectOption && (
                                    <X className="w-5 h-5 text-white" />
                                  )}
                                </div>

                                <span
                                  className={`font-semibold flex-shrink-0 ${textClass}`}
                                >
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>

                                <span className={textClass}>{opt}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
