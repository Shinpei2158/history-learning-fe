"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Sparkles, AlertCircle } from "lucide-react";
import BackButton from "@/components/general/BackButton";
import { useUser } from "@/contexts/UserContext";

interface LessonQuestion {
  _id: string;
  question: string;
  options: string[];
  correctAnswer: number[];
}

interface Lesson {
  _id: string;
  title: string;
  grade: string;
  link: string;
  video: string;
  createdBy?: { name: string };
  questions: LessonQuestion[];
}

enum Grade {
  GRADE_6 = "grade_6",
  GRADE_7 = "grade_7",
  GRADE_8 = "grade_8",
  GRADE_9 = "grade_9",
  GENERAL = "general",
}

export default function LessonDetailPage() {
  const router = useRouter();
  const { id } = useParams();
  const { user } = useUser();

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [canComplete, setCanComplete] = useState(false);

  const [startTime, setStartTime] = useState<number | null>(null);
  const [, setTimeSpent] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<"slide" | "video">("slide");

  const getGradeColor = (gradeValue: string) => {
    const colors: Record<string, string> = {
      [Grade.GRADE_6]: "from-emerald-300 to-teal-500",
      [Grade.GRADE_7]: "from-sky-300 to-blue-500",
      [Grade.GRADE_8]: "from-violet-300 to-purple-500",
      [Grade.GRADE_9]: "from-orange-300 to-red-500",
      [Grade.GENERAL]: "from-yellow-300 to-yellow-500",
    };
    return colors[gradeValue] || "from-gray-500 to-slate-500";
  };

  const getGradeBorderColor = (gradeValue: string) => {
    const colors: Record<string, string> = {
      [Grade.GRADE_6]: "border-emerald-200 hover:border-emerald-400",
      [Grade.GRADE_7]: "border-sky-200 hover:border-sky-400",
      [Grade.GRADE_8]: "border-violet-200 hover:border-violet-400",
      [Grade.GRADE_9]: "border-orange-200 hover:border-orange-400",
      [Grade.GENERAL]: "border-yellow-200 hover:border-yellow-400",
    };
    return colors[gradeValue] || "border-gray-200 hover:border-gray-400";
  };

  const getGradeAccentColor = (gradeValue: string) => {
    const colors: Record<string, string> = {
      [Grade.GRADE_6]: "text-emerald-600 bg-emerald-50",
      [Grade.GRADE_7]: "text-sky-600 bg-sky-50",
      [Grade.GRADE_8]: "text-violet-600 bg-violet-50",
      [Grade.GRADE_9]: "text-orange-600 bg-orange-50",
      [Grade.GENERAL]: "text-yellow-600 bg-yellow-50",
    };
    return colors[gradeValue] || "text-gray-600 bg-gray-50";
  };

  const getCompletionTickColor = (gradeValue: string) => {
    const colors: Record<string, string> = {
      [Grade.GRADE_6]: "text-emerald-600 bg-emerald-100",
      [Grade.GRADE_7]: "text-sky-600 bg-sky-100",
      [Grade.GRADE_8]: "text-violet-600 bg-violet-100",
      [Grade.GRADE_9]: "text-orange-600 bg-orange-100",
      [Grade.GENERAL]: "text-yellow-600 bg-yellow-100",
    };
    return colors[gradeValue] || "text-green-600 bg-green-100";
  };

  const getGradeSelectColor = (gradeValue: string) => {
    const colors: Record<string, string> = {
      [Grade.GRADE_6]: "border-emerald-400 bg-emerald-50 text-emerald-600",
      [Grade.GRADE_7]: "border-sky-400 bg-sky-50 text-sky-600",
      [Grade.GRADE_8]: "border-violet-400 bg-violet-50 text-violet-600",
      [Grade.GRADE_9]: "border-orange-400 bg-orange-50 text-orange-600",
      [Grade.GENERAL]: "border-yellow-400 bg-yellow-50 text-yellow-600",
    };
    return colors[gradeValue] || "border-blue-400 bg-blue-50 text-blue-600";
  };

  const timeKey = `lesson-time-${user?._id}-${id}`;

  useEffect(() => {
    if (!id || !user) return;

    const saved = localStorage.getItem(timeKey);
    const now = Date.now();

    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.id === id) {
        // Lấy startTime cũ, answers cũ
        setStartTime(parsed.startTime ?? now);
        setAnswers(parsed.answers ?? {});
        setTimeSpent(Math.floor((now - (parsed.startTime ?? now)) / 1000));
        console.log("Khôi phục tiến trình từ localStorage");
        return;
      } else {
        localStorage.removeItem(timeKey);
      }
    }

    setStartTime(now);
    setTimeSpent(0);
  }, [id, timeKey, user]);

  useEffect(() => {
    const fetchLesson = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/lessons/${id}`,
          { withCredentials: true }
        );
        setLesson(res.data);
      } catch (err) {
        console.error("Lỗi khi lấy bài học:", err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchLesson();
  }, [id]);

  const handleSelect = (qId: string, index: number, isSingle: boolean) => {
    if (submitted) return;

    setAnswers((prev) => {
      if (isSingle) {
        // nếu chỉ có 1 đáp án đúng → radio (ghi đè)
        return { ...prev, [qId]: [index] };
      } else {
        // nếu có nhiều đáp án đúng → checkbox (toggle)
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

  const handleSubmit = () => {
    if (!lesson) return;
    let correctCount = 0;

    lesson.questions.forEach((q) => {
      const correctSet = new Set<number>(
        (q.correctAnswer || []).map((x) => Number(x))
      );

      const selected = answers[q._id] || [];

      const isCorrect =
        selected.length === correctSet.size &&
        selected.every((i) => correctSet.has(i));

      if (isCorrect) correctCount++;
    });

    const percent = Math.round((correctCount / lesson.questions.length) * 100);
    setScore(percent);
    setSubmitted(true);
    setCanComplete(percent >= 80);
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
    setScore(null);
    setCanComplete(false);
  };

  const handleComplete = async () => {
    if (!lesson || startTime === null) return;

    const endTime = Date.now();
    const duration = Math.floor((endTime - startTime) / 1000);

    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/lesson-learn/${lesson?._id}/update`,
        { score, timeSpent: duration },
        { withCredentials: true }
      );
      localStorage.removeItem(timeKey);
      router.push("/lessons");
    } catch (err) {
      console.error("Lỗi khi cập nhật tiến độ:", err);
      alert("Không thể cập nhật tiến độ.");
    }
  };

  if (loading)
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600">Đang tải bài học...</p>
        </div>
      </div>
    );

  if (!lesson)
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-green-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto text-gray-400 mb-4" size={48} />
          <p className="text-gray-600">Không tìm thấy bài học.</p>
        </div>
      </div>
    );

  const gradeColor = getGradeColor(lesson.grade);
  const gradeBorderColor = getGradeBorderColor(lesson.grade);
  const gradeAccentColor = getGradeAccentColor(lesson.grade);
  const completionTickColor = getCompletionTickColor(lesson.grade);
  const gradeSelectColor = getGradeSelectColor(lesson.grade);

  return (
    <div>
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-8">
          <BackButton />

          <div className="flex items-start gap-4">
            <div
              className={`w-16 h-16 rounded-xl bg-gradient-to-br ${gradeColor} flex items-center justify-center flex-shrink-0 shadow-lg`}
            >
              <Sparkles className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {lesson.title}
              </h1>
              {lesson.createdBy && (
                <p className="text-gray-600">
                  Tác giả:{" "}
                  <span className="font-medium">{lesson.createdBy.name}</span>
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mb-8">
          {lesson.video ? (
            <div>
              {/* Tabs */}
              <div className="flex border-b mb-4">
                {(["slide", "video"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 font-semibold transition-colors ${
                      activeTab === tab
                        ? "border-b-2 border-emerald-500 text-emerald-600"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {tab === "slide" ? "Slide" : "Video"}
                  </button>
                ))}
              </div>

              {/* Nội dung */}
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden border-2 border-gray-100 hover:shadow-xl transition-shadow">
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: 0,
                    paddingTop: "56.25%",
                    overflow: "hidden",
                  }}
                >
                  {activeTab === "slide" ? (
                    <iframe
                      loading="lazy"
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        border: "none",
                      }}
                      src={lesson.link}
                      allowFullScreen
                    ></iframe>
                  ) : (
                    <video
                      controls
                      preload="metadata"
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    >
                      <source
                        src={`${process.env.NEXT_PUBLIC_API_URL}/videos/${lesson.video}`}
                        type="video/mp4"
                      />
                      Trình duyệt của bạn không hỗ trợ video.
                    </video>
                  )}
                </div>
              </div>
            </div>
          ) : (
            // Nếu chỉ có slide
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden border-2 border-gray-100 hover:shadow-xl transition-shadow">
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: 0,
                  paddingTop: "56.25%",
                  overflow: "hidden",
                }}
              >
                <iframe
                  loading="lazy"
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    border: "none",
                  }}
                  src={lesson.link}
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          )}
        </div>

        {lesson.questions.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
              <div
                className={`w-10 h-10 rounded-lg bg-gradient-to-br ${gradeColor} flex items-center justify-center`}
              >
                <span className="text-white font-bold text-lg">?</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900">
                Câu hỏi kiểm tra
              </h2>
              <span className="ml-auto text-sm font-medium text-gray-600">
                {lesson.questions.length} câu
              </span>
            </div>

            {lesson.questions.map((q, idx) => {
              const selected = answers[q._id] || [];
              const correctIndexes = (q.correctAnswer || []).map((x) =>
                Number(x)
              );
              const correctCount = correctIndexes.length;
              const correctSet = new Set<number>(correctIndexes);
              const isSingle = correctCount === 1;

              return (
                <div
                  key={`${q._id}-${idx}`}
                  className={`bg-white rounded-2xl shadow-lg border-2 transition-all overflow-hidden ${gradeBorderColor} hover:shadow-xl`}
                >
                  <div className={`h-1 bg-gradient-to-r ${gradeColor}`}></div>

                  <div className="p-6">
                    <div className="flex items-start gap-4 mb-4">
                      <div
                        className={`w-8 h-8 rounded-lg ${gradeAccentColor} flex items-center justify-center flex-shrink-0 font-bold text-sm`}
                      >
                        {idx + 1}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 text-lg mb-2">
                          {q.question}
                        </p>
                        <p
                          className={`text-sm font-medium ${gradeAccentColor}`}
                        >
                          Chọn {correctCount} đáp án đúng
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 mt-4">
                      {q.options.map((opt, i) => {
                        const isSelected = selected.includes(i);
                        const isCorrect = correctSet.has(i);

                        let optionClass =
                          "border-gray-200 bg-white hover:bg-gray-50";
                        if (submitted && isSelected) {
                          if (isCorrect) {
                            optionClass = `border-emerald-400 bg-emerald-50 ${completionTickColor}`;
                          } else {
                            optionClass =
                              "border-red-400 bg-red-50 text-red-600";
                          }
                        } else if (!submitted && isSelected) {
                          optionClass = gradeSelectColor;
                        }

                        return (
                          <button
                            key={i}
                            onClick={() => handleSelect(q._id, i, isSingle)}
                            disabled={submitted}
                            className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all font-medium flex items-center gap-3 ${optionClass} ${
                              submitted ? "cursor-default" : "cursor-pointer"
                            }`}
                          >
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                                isSelected
                                  ? "border-current bg-current"
                                  : "border-gray-300"
                              }`}
                            >
                              {isSelected &&
                                (isSingle ? (
                                  // Radio kiểu chấm tròn
                                  <div className="w-2.5 h-2.5 rounded-full bg-white"></div>
                                ) : (
                                  // Checkbox kiểu tick
                                  <svg
                                    className="w-3 h-3 text-white"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                ))}
                            </div>

                            <span>
                              {String.fromCharCode(65 + i)}. {opt}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}

            {submitted && (
              <div
                className={`rounded-2xl shadow-lg border-2 p-6 ${
                  score && score >= 80
                    ? "border-emerald-200 bg-emerald-50"
                    : "border-orange-200 bg-orange-50"
                }`}
              >
                <div className="flex items-center gap-4">
                  {score && score >= 80 ? (
                    <CheckCircle2
                      className="text-emerald-600 flex-shrink-0"
                      size={32}
                    />
                  ) : (
                    <AlertCircle
                      className="text-orange-600 flex-shrink-0"
                      size={32}
                    />
                  )}
                  <div>
                    <p
                      className={`text-lg font-bold ${
                        score && score >= 80
                          ? "text-emerald-600"
                          : "text-orange-600"
                      }`}
                    >
                      Kết quả: {score}%
                    </p>
                    <p
                      className={`text-sm font-medium ${
                        score && score >= 80
                          ? "text-emerald-700"
                          : "text-orange-700"
                      }`}
                    >
                      {score && score >= 80
                        ? "🎉 Bạn đã đạt yêu cầu!"
                        : "Bạn cần đạt 80% để hoàn thành bài học"}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-4">
              {!submitted && (
                <Button
                  onClick={handleSubmit}
                  className={`bg-gradient-to-r ${gradeColor} text-white font-semibold px-6 py-3 rounded-xl hover:shadow-lg transition-all`}
                >
                  Nộp bài
                </Button>
              )}

              {submitted && (
                <>
                  <Button
                    onClick={handleReset}
                    variant="outline"
                    className="font-semibold px-6 py-3 rounded-xl border-2 border-gray-300 hover:bg-gray-50 bg-transparent"
                  >
                    Làm lại
                  </Button>
                  {canComplete && (
                    <Button
                      onClick={handleComplete}
                      className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold px-6 py-3 rounded-xl hover:shadow-lg transition-all"
                    >
                      ✓ Hoàn thành bài học
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
