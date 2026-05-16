"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import {
  ChevronLeft,
  ChevronRight,
  Trophy,
  BookOpen,
  CheckCircle,
  XCircle,
  Heart,
  RotateCcw,
  ArrowLeft,
} from "lucide-react";
import BackButton from "@/components/general/BackButton";

interface Question {
  _id: string;
  question: string;
  options: string[];
  answer: number[];
}

interface Flashcard {
  _id: string;
  title: string;
  questions: Question[];
}

export default function FlashcardDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [flashcard, setFlashcard] = useState<Flashcard | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<null | "remember" | "notRemember">(
    null
  );
  const [reviewQuestions, setReviewQuestions] = useState<Question[]>([]);
  const [reviewMode, setReviewMode] = useState(false);
  const [liked, setLiked] = useState(false);
  const [slideDirection, setSlideDirection] = useState<"left" | "right">(
    "right"
  );

  const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    withCredentials: true,
  });

  const handleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const updateProgress = useCallback(
    async (newIndex: number, completed = false) => {
      try {
        await api.post(`/api/flashcards/${id}/progress`, {
          currentIndex: newIndex,
          completed,
        });
      } catch (err) {
        console.error("Lỗi update progress:", err);
      }
    },
    [api, id]
  );

  const handleNext = useCallback(async () => {
    // Kiểm tra flashcard đã load chưa
    if (!flashcard) return;

    const questions = reviewMode ? reviewQuestions : flashcard.questions;

    if (currentIndex < questions.length - 1) {
      setSlideDirection("right");
      const newIndex = currentIndex + 1;
      setCurrentIndex(newIndex);
      setIsFlipped(false);

      if (!reviewMode) {
        await updateProgress(newIndex);
      }
    } else {
      if (!reviewMode) {
        await updateProgress(currentIndex, true);
      }

      const res = await api.get(`/api/flashcards/${id}/unremembered`);
      setReviewQuestions(res.data);
      setIsCompleted(true);
    }
  }, [
    flashcard,
    reviewMode,
    reviewQuestions,
    currentIndex,
    updateProgress,
    api,
    id,
  ]);

  const handlePrevious = useCallback(async () => {
    if (currentIndex > 0) {
      setSlideDirection("left");
      const newIndex = currentIndex - 1;
      setCurrentIndex(newIndex);
      setIsFlipped(false);

      if (!reviewMode) {
        await updateProgress(newIndex);
      }
    }
  }, [currentIndex, reviewMode, updateProgress]);

  const handleToggleLike = async () => {
    try {
      const res = await api.post(`/api/flashcards/${id}/like`);
      setLiked(res.data.liked);
    } catch (err) {
      console.error("Lỗi toggle like:", err);
    }
  };

  const handleReview = async () => {
    try {
      const res = await api.get(`/api/flashcards/${id}/unremembered`);
      if (res.data.length > 0) {
        setReviewQuestions(res.data);
        setReviewMode(true);
        setCurrentIndex(0);
        setIsCompleted(false);
        setIsFlipped(false);
      }
    } catch (err) {
      console.error("Lỗi lấy thẻ chưa nhớ:", err);
    }
  };

  const markQuestion = async (questionId: string, isRemembered: boolean) => {
    try {
      await api.post(`/api/flashcards/${id}/mark-question`, {
        questionId,
        isRemembered,
      });

      setFeedback(isRemembered ? "remember" : "notRemember");

      setTimeout(() => {
        setFeedback(null);
        handleNext();
      }, 800);
    } catch (err) {
      console.error("Lỗi mark question:", err);
    }
  };

  // Gọi API lấy flashcard
  useEffect(() => {
    if (!id) return;
    const fetchFlashcard = async () => {
      try {
        const res = await api.get(`/api/flashcards/${id}`);
        setFlashcard(res.data);
      } catch (err) {
        console.error("Lỗi lấy flashcard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFlashcard();
  }, [api, id]);

  // Check like flashcard
  useEffect(() => {
    if (!id) return;
    const fetchLiked = async () => {
      try {
        const res = await api.get(`/api/flashcards/${id}/is-liked`);
        setLiked(res.data);
      } catch (err) {
        console.error("Lỗi check liked:", err);
      }
    };
    fetchLiked();
  }, [api, id]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Không cho dùng phím tắt khi đang loading hoặc có feedback
      if (loading || feedback) return;

      if (e.code === "Space") {
        e.preventDefault();
        handleFlip();
      }

      if (e.code === "ArrowLeft" && currentIndex > 0) {
        e.preventDefault();
        handlePrevious();
      }

      if (e.code === "ArrowRight") {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [loading, feedback, currentIndex, handleFlip, handleNext, handlePrevious]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-100">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-blue-700 font-medium">Đang tải flashcard...</p>
        </div>
      </div>
    );
  }

  if (!flashcard) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-100">
        <p className="text-gray-600">Không tìm thấy flashcard</p>
      </div>
    );
  }

  if (isCompleted) {
    const hasUnremembered = reviewQuestions.length > 0;

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-100 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-blue-400 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-cyan-400 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        <div className="bg-white p-10 rounded-3xl shadow-2xl text-center max-w-md relative z-10 border border-blue-100 animate-scale-in">
          <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg animate-bounce-slow">
            <Trophy className="w-12 h-12 text-white" />
          </div>

          <h2 className="text-3xl font-bold mb-3 bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
            {hasUnremembered || !reviewMode ? "Hoàn thành!" : "Xuất sắc!"}
          </h2>

          {reviewMode ? (
            <p className="text-gray-600 mb-2">
              {hasUnremembered
                ? `Bạn vẫn còn ${reviewQuestions.length} thẻ chưa nhớ`
                : "Bạn đã nhớ hết tất cả các thẻ!"}
            </p>
          ) : (
            <p className="text-gray-600 mb-2">
              Bạn đã học hết {flashcard.questions.length} thẻ.
            </p>
          )}

          <div className="flex flex-col gap-3 mt-8">
            {hasUnremembered && (
              <button
                onClick={handleReview}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-6 py-3 rounded-xl transition-all transform hover:scale-105 shadow-lg font-medium"
              >
                {reviewMode ? "Ôn tiếp thẻ chưa nhớ" : "Ôn lại thẻ chưa nhớ"}
              </button>
            )}
            <button
              onClick={() => router.push("/flashcards")}
              className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white px-6 py-3 rounded-xl transition-all transform hover:scale-105 shadow-lg font-medium"
            >
              Về trang chính
            </button>
          </div>
        </div>
      </div>
    );
  }

  const questions = reviewMode ? reviewQuestions : flashcard.questions;
  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  const correctAnswers = currentQuestion.answer
    .map((idx) => currentQuestion.options[idx])
    .filter(Boolean)
    .join(", ");

  return (
    <div className="relative h-screen flex flex-col overflow-hidden pt-6 -z-0">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-400 rounded-full blur-3xl"></div>
      </div>

      <div className="bg-white/50 backdrop-blur-md shadow-md border-b border-blue-100 px-4 py-3 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto">
          <BackButton href="/flashcards" />

          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg shadow-md">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              {flashcard.title} {reviewMode && "(Ôn lại)"}
            </h1>

            <button
              onClick={handleToggleLike}
              className="ml-2 p-2 rounded-full hover:bg-blue-50 transition-all transform hover:scale-110 group"
              title={liked ? "Bỏ thích" : "Thích"}
            >
              <Heart
                className={`w-6 h-6 transition-all ${
                  liked
                    ? "fill-red-500 text-red-500 scale-110"
                    : "text-gray-400 group-hover:text-red-400"
                }`}
              />
            </button>

            <button
              onClick={() => router.push(`/quiz/${id}`)}
              className="ml-auto bg-gradient-to-r from-sky-500 to-emerald-500 text-white px-5 py-2.5 rounded-xl hover:from-sky-600 hover:to-emerald-600 transition-all transform hover:scale-105 shadow-md font-medium"
            >
              Làm Quiz
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-full">
              {currentIndex + 1} / {questions.length}
            </span>
            <div className="flex-1 h-3 bg-gray-200 rounded-full overflow-hidden shadow-inner">
              <div
                className="h-3 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-500 shadow-sm"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-sm font-semibold text-blue-700">
              {Math.round(progress)}%
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto mt-12 px-4 relative z-10">
          <div
            className={`relative w-full h-[65vh] cursor-pointer mb-8 transition-all duration-500 ${
              slideDirection === "right"
                ? "animate-slide-in-right"
                : "animate-slide-in-left"
            }`}
            style={{ perspective: "1500px" }}
            onClick={handleFlip}
          >
            <div
              className={`relative w-full h-full transition-transform duration-400 ${
                isFlipped ? "rotate-x-180" : ""
              }`}
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="absolute inset-0 backface-hidden bg-white rounded-3xl shadow-2xl p-8 flex flex-col justify-start overflow-y-auto border border-blue-100">
                <div className="flex items-start gap-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md flex-shrink-0">
                    Q
                  </div>

                  <div>
                    <h2 className="text-2xl font-bold text-gray-800 leading-tight">
                      {currentQuestion.question}
                    </h2>
                    <h3 className="text-sm text-gray-600 mt-1">
                      Chọn {currentQuestion.answer.length} đáp án
                    </h3>
                  </div>
                </div>

                <ul className="space-y-3">
                  {currentQuestion.options.map((option, idx) => (
                    <li
                      key={idx}
                      className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl flex items-center gap-3 border border-blue-100 hover:border-blue-300 transition-all hover:shadow-md transform hover:translate-x-1"
                    >
                      <span className="w-8 h-8 flex items-center justify-center bg-gradient-to-br from-blue-500 to-cyan-600 text-white rounded-lg font-bold text-sm shadow-sm flex-shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="text-gray-700 font-medium">
                        {option}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-6 flex items-center justify-center gap-2 text-blue-400">
                  <RotateCcw className="w-4 h-4 animate-spin-slow" />
                  <p className="text-sm font-medium">
                    Nhấn Space để xem đáp án
                  </p>
                </div>
              </div>

              <div
                className="absolute inset-0 backface-hidden bg-gradient-to-br from-green-500 via-emerald-500 to-teal-600 text-white rounded-3xl shadow-2xl p-8 flex flex-col justify-center items-center overflow-y-auto border-2 border-green-400"
                style={{ transform: "rotateX(180deg)" }}
              >
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-sm">
                  <CheckCircle className="w-10 h-10 text-white" />
                </div>

                <h3 className="text-2xl font-bold mb-4">Đáp án đúng:</h3>
                <p className="text-3xl font-bold text-center leading-relaxed px-4 bg-white/10 py-4 rounded-2xl backdrop-blur-sm border border-white/20">
                  {correctAnswers}
                </p>

                <div className="mt-8 flex items-center gap-2 text-green-100">
                  <RotateCcw className="w-4 h-4 animate-spin-slow" />
                  <p className="text-sm font-medium">
                    Nhấn Space để quay lại câu hỏi
                  </p>
                </div>
              </div>

              {feedback && (
                <div className="absolute inset-0 bg-white/95 backdrop-blur-sm rounded-3xl flex items-center justify-center z-20 animate-fade-in">
                  <div
                    className={`text-center transform animate-bounce-in ${
                      feedback === "remember"
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {feedback === "remember" ? (
                      <CheckCircle className="w-24 h-24 mx-auto mb-4" />
                    ) : (
                      <XCircle className="w-24 h-24 mx-auto mb-4" />
                    )}
                    <span className="text-4xl font-bold">
                      {feedback === "remember" ? "Nhớ rồi!" : "Chưa nhớ"}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-center gap-4 mb-8">
            <button
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              className="px-6 py-3 rounded-xl bg-white border-2 border-blue-200 text-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all transform hover:scale-105 active:scale-95 hover:border-blue-300 hover:shadow-lg font-semibold flex items-center gap-2"
            >
              <ChevronLeft className="w-5 h-5" />
              Trước
            </button>

            <button
              disabled={!!feedback}
              onClick={() => markQuestion(currentQuestion._id, true)}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 transition-all transform hover:scale-105 active:scale-95 shadow-xl hover:shadow-2xl font-bold text-lg"
            >
              <CheckCircle className="w-6 h-6" />
              Nhớ rồi
            </button>

            <button
              disabled={!!feedback}
              onClick={() => markQuestion(currentQuestion._id, false)}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-red-500 to-pink-600 text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 transition-all transform hover:scale-105 active:scale-95 shadow-xl hover:shadow-2xl font-bold text-lg"
            >
              <XCircle className="w-6 h-6" />
              Chưa nhớ
            </button>

            <button
              onClick={handleNext}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-600 text-white transition-all transform hover:scale-105 active:scale-95 hover:shadow-lg font-semibold flex items-center gap-2"
            >
              {currentIndex === questions.length - 1
                ? "Hoàn thành"
                : "Tiếp theo"}
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .backface-hidden {
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }

        .rotate-x-180 {
          transform: rotateX(180deg);
        }

        .duration-400 {
          transition-duration: 0.4s;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes bounceIn {
          0% {
            transform: scale(0.3);
            opacity: 0;
          }
          50% {
            transform: scale(1.05);
          }
          70% {
            transform: scale(0.9);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }

        @keyframes scaleIn {
          from {
            transform: scale(0.9);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }

        @keyframes slideInRight {
          from {
            transform: translateX(100px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        @keyframes slideInLeft {
          from {
            transform: translateX(-100px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        @keyframes bounceSlow {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @keyframes spinSlow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .animate-fade-in {
          animation: fadeIn 0.3s ease-out;
        }

        .animate-bounce-in {
          animation: bounceIn 0.6s ease-out;
        }

        .animate-scale-in {
          animation: scaleIn 0.5s ease-out;
        }

        .animate-slide-in-right {
          animation: slideInRight 0.4s ease-out;
        }

        .animate-slide-in-left {
          animation: slideInLeft 0.4s ease-out;
        }

        .animate-bounce-slow {
          animation: bounceSlow 2s ease-in-out infinite;
        }

        .animate-spin-slow {
          animation: spinSlow 3s linear infinite;
        }

        .delay-1000 {
          animation-delay: 1s;
        }
      `}</style>
    </div>
  );
}
