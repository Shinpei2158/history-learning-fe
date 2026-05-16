"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import {
  Search,
  Grid3x3,
  List,
  BookOpen,
  CheckCircle2,
  Circle,
  User,
  Layers,
  Sparkles,
} from "lucide-react";

enum Grade {
  GRADE_6 = "grade_6",
  GRADE_7 = "grade_7",
  GRADE_8 = "grade_8",
  GRADE_9 = "grade_9",
  GENERAL = "general",
}

interface Lesson {
  _id: string;
  title: string;
  grade: Grade;
  link: string;
  createdBy?: { name: string };
  createdAt: string;
}

export default function LessonsPage() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [grade, setGrade] = useState<Grade | "">("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(
    new Set()
  );

  useEffect(() => {
    const fetchLessons = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/lessons`,
          {
            withCredentials: true,
            params: grade ? { grade } : {},
          }
        );
        setLessons(res.data);

        const completedRes = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/lesson-learn/completed`,
          {
            withCredentials: true,
          }
        );
        setCompletedLessons(new Set(completedRes.data));
      } catch (err) {
        console.error("Lỗi khi fetch lessons hoặc completed:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchLessons();
  }, [grade]);

  const filtered = lessons.filter((l) =>
    l.title.toLowerCase().includes(search.toLowerCase())
  );

  const getGradeLabel = (gradeValue: Grade) => {
    if (gradeValue === Grade.GENERAL) return "Chung";
    return `Lớp ${gradeValue.replace("grade_", "")}`;
  };

  const getGradeColor = (gradeValue: Grade) => {
    const colors = {
      [Grade.GRADE_6]: "from-emerald-300 to-teal-500",
      [Grade.GRADE_7]: "from-sky-300 to-blue-500",
      [Grade.GRADE_8]: "from-violet-300 to-purple-500",
      [Grade.GRADE_9]: "from-orange-300 to-red-500",
      [Grade.GENERAL]: "from-yellow-300 to-yellow-500",
    };
    return colors[gradeValue] || "from-gray-500 to-slate-500";
  };

  const getHoverGradeColor = (gradeValue: Grade) => {
    const hoverColors = {
      [Grade.GRADE_6]: "hover:border-emerald-400 hover:shadow-emerald-200",
      [Grade.GRADE_7]: "hover:border-sky-400 hover:shadow-sky-200",
      [Grade.GRADE_8]: "hover:border-violet-400 hover:shadow-violet-200",
      [Grade.GRADE_9]: "hover:border-orange-400 hover:shadow-orange-200",
      [Grade.GENERAL]: "hover:border-yellow-400 hover:shadow-yellow-200",
    };
    return (
      hoverColors[gradeValue] || "hover:border-gray-400 hover:shadow-slate-200"
    );
  };

  const getTitleHoverColor = (gradeValue: Grade) => {
    const titleColors = {
      [Grade.GRADE_6]: "group-hover:text-emerald-600",
      [Grade.GRADE_7]: "group-hover:text-sky-600",
      [Grade.GRADE_8]: "group-hover:text-violet-600",
      [Grade.GRADE_9]: "group-hover:text-orange-600",
      [Grade.GENERAL]: "group-hover:text-yellow-600",
    };
    return titleColors[gradeValue] || "group-hover:text-emerald-600";
  };

  const getBorderColor = (selectedGrade: Grade | "") => {
    if (!selectedGrade) return "border-gray-100";

    const borderColors = {
      [Grade.GRADE_6]: "border-emerald-300",
      [Grade.GRADE_7]: "border-sky-300",
      [Grade.GRADE_8]: "border-violet-300",
      [Grade.GRADE_9]: "border-orange-300",
      [Grade.GENERAL]: "border-yellow-300",
    };
    return borderColors[selectedGrade] || "border-gray-100";
  };

  return (
    <div>
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            KHO HỌC LIỆU
          </h1>
          <p className="text-gray-600 italic">
            Khám phá và học tập với nguồn tài liệu đa dạng
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-100">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-4">
            <div className="relative flex-1 w-full">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Tìm kiếm theo tiêu đề học liệu..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition-all"
              />
            </div>

            <div className="flex gap-2 bg-gray-100 rounded-xl p-1">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2.5 rounded-lg transition-all ${
                  viewMode === "grid"
                    ? "bg-white text-emerald-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <Grid3x3 size={20} />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2.5 rounded-lg transition-all ${
                  viewMode === "list"
                    ? "bg-white text-emerald-600 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <List size={20} />
              </button>
            </div>
          </div>

          <div
            className={`flex flex-wrap items-center gap-3 p-4 rounded-xl transition-all duration-500 bg-white border border-gray-100
            }`}
          >
            <span
              className={`text-sm font-medium ${
                grade ? "text-white/90" : "text-gray-700"
              }`}
            >
              Lọc theo lớp:
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setGrade("")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  grade === ""
                    ? "bg-gradient-to-r from-sky-500 to-teal-500 text-white shadow-md"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Tất cả
              </button>

              {Object.values(Grade).map((gradeValue) => (
                <button
                  key={gradeValue}
                  onClick={() => setGrade(gradeValue)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    grade === gradeValue
                      ? `bg-gradient-to-r ${getGradeColor(
                          gradeValue
                        )} text-white shadow-md`
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {getGradeLabel(gradeValue)}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-sm">
            <div className="text-gray-600">
              <span className="font-bold">{filtered.length}</span> học liệu
              {search && (
                <span className="text-sky-600 ml-2">
                  - Kết quả tìm kiếm cho {` "${search}" `}
                </span>
              )}
            </div>
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 size={16} className="text-green-500" />
                <span className="text-gray-600">Đã hoàn thành</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Circle size={16} className="text-gray-400" />
                <span className="text-gray-600">Chưa học</span>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600">Đang tải...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-lg">
            <BookOpen className="mx-auto text-gray-300 mb-4" size={64} />
            <p className="text-gray-500 text-lg">
              {search
                ? "Không tìm thấy học liệu phù hợp"
                : "Chưa có học liệu nào"}
            </p>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((lesson) => {
              const isCompleted = completedLessons.has(lesson._id);
              return (
                <Link
                  key={lesson._id}
                  href={`/lessons/${lesson._id}`}
                  className="group"
                >
                  <div
                    className={`bg-white rounded-2xl shadow-lg overflow-hidden border-2 transition-all duration-300 h-full flex flex-col border-gray-100 ${getHoverGradeColor(
                      lesson.grade
                    )}
                    hover:shadow-2xl hover:scale-105 `}
                  >
                    <div
                      className={`h-3 bg-gradient-to-r ${getGradeColor(
                        lesson.grade
                      )}`}
                    ></div>

                    <div className="p-6 flex-1 flex flex-col relative">
                      <div className="absolute top-4 right-4">
                        {isCompleted ? (
                          <div
                            className={`w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center group-hover:scale-110 transition-transform`}
                          >
                            <CheckCircle2
                              className="text-emerald-600"
                              size={20}
                            />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Circle className="text-gray-400" size={20} />
                          </div>
                        )}
                      </div>

                      <div className="mb-4 pr-12">
                        <h2
                          className={`font-bold text-xl text-gray-900 line-clamp-2 ${getTitleHoverColor(
                            lesson.grade
                          )} transition-colors leading-tight`}
                        >
                          {lesson.title}
                        </h2>
                      </div>

                      <div className="mt-auto space-y-3">
                        {lesson.createdBy && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <User size={16} className="text-emerald-600" />
                            <span>{lesson.createdBy.name}</span>
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r ${getGradeColor(
                              lesson.grade
                            )} rounded-lg text-sm font-medium text-white shadow-sm`}
                          >
                            <Layers size={14} />
                            {getGradeLabel(lesson.grade)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((lesson) => {
              const isCompleted = completedLessons.has(lesson._id);
              return (
                <Link
                  key={lesson._id}
                  href={`/lessons/${lesson._id}`}
                  className="group block"
                >
                  <div
                    className={`bg-white rounded-2xl shadow-lg p-6 border-2 transition-all duration-300 ${
                      isCompleted
                        ? `${getBorderColor(
                            lesson.grade
                          )} ${getHoverGradeColor}`
                        : `border-gray-100 ${getHoverGradeColor(lesson.grade)}`
                    } hover:shadow-2xl hover:translate-x-2`}
                  >
                    <div className="flex gap-6 items-center">
                      <div
                        className={`w-16 h-16 rounded-xl bg-gradient-to-br ${getGradeColor(
                          lesson.grade
                        )} flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="text-white" size={28} />
                        ) : (
                          <BookOpen className="text-white" size={28} />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h2
                          className={`font-bold text-xl text-gray-900 mb-2 ${getTitleHoverColor(
                            lesson.grade
                          )} transition-colors`}
                        >
                          {lesson.title}
                        </h2>

                        <div className="flex flex-wrap items-center gap-4">
                          {lesson.createdBy && (
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <User size={16} className="text-emerald-600" />
                              <span>{lesson.createdBy.name}</span>
                            </div>
                          )}

                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r ${getGradeColor(
                              lesson.grade
                            )} rounded-lg text-sm font-medium text-white shadow-sm`}
                          >
                            <Layers size={14} />
                            {getGradeLabel(lesson.grade)}
                          </span>

                          {isCompleted && (
                            <span
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-bold ${getTitleHoverColor(
                                lesson.grade
                              )}`}
                            >
                              <Sparkles size={14} />
                              Đã hoàn thành
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
