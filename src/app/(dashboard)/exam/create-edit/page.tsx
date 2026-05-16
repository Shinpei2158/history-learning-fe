"use client";

import type React from "react";

import { useEffect, useState } from "react";
import axios from "axios";
import { Plus, Trash2, Edit2, X, Check } from "lucide-react";
import toast from "react-hot-toast";
import { useSearchParams } from "next/navigation";
import BackButton from "@/components/general/BackButton";

export enum Grade {
  GRADE_6 = "grade_6",
  GRADE_7 = "grade_7",
  GRADE_8 = "grade_8",
  GRADE_9 = "grade_9",
  GENERAL = "general",
}

interface ExamQuestion {
  _id?: string;
  question: string;
  options: string[];
  answers: number[];
}

interface ExamBank {
  _id: string;
  title: string;
  grade: Grade;
  description?: string;
  isPublished: boolean;
  questions: ExamQuestion[];
  teacherId: string;
}

const gradeLabels: Record<Grade, string> = {
  [Grade.GRADE_6]: "Lớp 6",
  [Grade.GRADE_7]: "Lớp 7",
  [Grade.GRADE_8]: "Lớp 8",
  [Grade.GRADE_9]: "Lớp 9",
  [Grade.GENERAL]: "Chung",
};

export default function CreateEditExamBankPage() {
  const searchParams = useSearchParams();
  const examId = searchParams.get("id");

  const [myExams, setMyExams] = useState<ExamBank[]>([]);
  const [selectedExam, setSelectedExam] = useState<ExamBank | null>(null);
  const [title, setTitle] = useState("");
  const [grade, setGrade] = useState<Grade>(Grade.GENERAL);
  const [description, setDescription] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);

  const fetchMyExams = async () => {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/exam/me`,
        { withCredentials: true }
      );
      setMyExams(res.data);
    } catch (err) {
      console.error("Lỗi khi lấy danh sách đề:", err);
    }
  };

  const fetchExamById = async (id: string) => {
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/exam/${id}`,
        { withCredentials: true }
      );
      const exam: ExamBank = res.data;
      if (exam) {
        setSelectedExam(exam);
        setTitle(exam.title);
        setGrade(exam.grade);
        setDescription(exam.description || "");
        setIsPublished(exam.isPublished);
        setQuestions(exam.questions || []);
      } else toast.error("Không tìm thấy đề thi");
    } catch (err) {
      console.error(err);
      toast.error("Lỗi khi tải đề thi");
    }
  };

  useEffect(() => {
    fetchMyExams();
    if (examId) fetchExamById(examId);
  }, [examId]);

  const handleAddQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      { question: "", options: ["", "", "", ""], answers: [] },
    ]);
  };

  const handleRemoveQuestion = (index: number) => {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleChangeQuestion = (
    index: number,
    field: keyof ExamQuestion,
    value: string | string[] | number[]
  ) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, [field]: value } : q))
    );
  };

  const handleSave = async () => {
    const error = validateExamBank();
    if (error) {
      toast.error(error);
      return;
    }

    try {
      const payload = {
        id: selectedExam?._id,
        title,
        grade,
        description,
        isPublished,
        questions,
      };

      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/exam/upsert`,
        payload,
        {
          withCredentials: true,
        }
      );

      const savedExam: ExamBank = res.data;
      toast.success("Lưu đề thi thành công");

      if (!selectedExam) {
        setMyExams((prev) => [savedExam, ...prev]);
        setSelectedExam(savedExam);
      } else {
        setMyExams((prev) =>
          prev.map((ex) => (ex._id === savedExam._id ? savedExam : ex))
        );
        setSelectedExam(savedExam);
      }
    } catch (err) {
      console.error(err);
      toast.error("Có lỗi khi lưu đề thi");
    }
  };

  const validateExamBank = (): string | null => {
    if (!title.trim()) return "Tiêu đề không được để trống.";
    if (questions.length === 0) return "Đề thi phải có ít nhất 1 câu hỏi.";

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question.trim())
        return `Câu trắc nghiệm ${i + 1} chưa có nội dung.`;
      if (q.options.length < 1) return `Câu ${i + 1} cần ít nhất 1 lựa chọn.`;
      if (q.answers.length === 0)
        return `Câu ${i + 1} cần ít nhất 1 đáp án đúng.`;
    }
    return null;
  };

  const handleDeleteExam = async (examId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Bạn có chắc chắn muốn xóa đề thi này?")) {
      try {
        await axios.delete(
          `${process.env.NEXT_PUBLIC_API_URL}/api/exam/${examId}`,
          { withCredentials: true }
        );
        setMyExams((prev) => prev.filter((ex) => ex._id !== examId));
        if (selectedExam?._id === examId) {
          setSelectedExam(null);
          setTitle("");
          setDescription("");
          setGrade(Grade.GENERAL);
          setIsPublished(false);
          setQuestions([]);
        }
        toast.success("Xóa đề thi thành công");
      } catch (err) {
        console.error(err);
        toast.error("Lỗi khi xóa đề thi");
      }
    }
  };

  const resetForm = () => {
    setSelectedExam(null);
    setTitle("");
    setDescription("");
    setGrade(Grade.GENERAL);
    setIsPublished(false);
    setQuestions([]);
  };

  return (
    <div className="pt-6">
      <BackButton />
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
        <div className="lg:col-span-1 space-y-3">
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
            <h2 className="text-sm font-semibold text-slate-900 mb-3 uppercase tracking-wide">
              Đề thi của tôi
            </h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {myExams.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  Chưa có đề thi nào
                </p>
              ) : (
                myExams.map((ex) => (
                  <div
                    key={ex._id}
                    className={`group p-3 rounded-lg border transition-all cursor-pointer ${
                      selectedExam?._id === ex._id
                        ? "bg-blue-50 border-blue-300 shadow-sm"
                        : "bg-slate-50 border-slate-200 hover:border-blue-200 hover:bg-blue-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className="flex-1 min-w-0"
                        onClick={() => fetchExamById(ex._id)}
                      >
                        <p className="font-medium text-sm text-slate-900 truncate">
                          {ex.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                            {gradeLabels[ex.grade]}
                          </span>
                          {ex.isPublished && (
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                              Công khai
                            </span>
                          )}
                          <span className="text-xs text-slate-500">
                            {ex.questions.length} câu
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <button
                          onClick={() => fetchExamById(ex._id)}
                          className="p-2 hover:bg-blue-100 rounded-lg transition-colors text-blue-600 hover:text-blue-700"
                          title="Chỉnh sửa"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => handleDeleteExam(ex._id, e)}
                          className="p-2 hover:bg-red-100 rounded-lg transition-colors text-red-500 hover:text-red-700"
                          title="Xóa"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <button
            onClick={resetForm}
            className="w-full bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-center gap-2 hover:bg-slate-50 hover:border-blue-300 transition-colors font-medium text-slate-700"
          >
            <Plus className="w-5 h-5" /> Tạo mới
          </button>
        </div>

        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">
              {selectedExam ? "Chỉnh sửa đề thi" : "Tạo đề thi mới"}
            </h1>

            <div className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-2">
                  Tiêu đề
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="Nhập tiêu đề đề thi..."
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-2">
                  Mô tả (tùy chọn)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  rows={2}
                  placeholder="Nhập mô tả đề thi..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-2">
                    Lớp
                  </label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value as Grade)}
                    className="w-full border border-slate-300 rounded-lg p-3 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-medium text-slate-700"
                  >
                    {Object.entries(gradeLabels).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end">
                  <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg hover:bg-slate-50 transition-colors w-full">
                    <input
                      type="checkbox"
                      checked={isPublished}
                      onChange={(e) => setIsPublished(e.target.checked)}
                      className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="font-semibold text-slate-700">
                      Công khai
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">Câu hỏi</h2>
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
                {questions.length} câu
              </span>
            </div>

            <div className="space-y-4 mb-6">
              {questions.map((q, idx) => (
                <div
                  key={idx}
                  className="border border-slate-200 rounded-lg p-5 transition-all hover:shadow-sm bg-slate-50"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-900">
                      Câu {idx + 1}
                    </h3>
                    <button
                      onClick={() => handleRemoveQuestion(idx)}
                      className="p-2 hover:bg-red-100 rounded-lg transition-colors text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  <input
                    type="text"
                    placeholder="Nội dung câu hỏi"
                    value={q.question}
                    onChange={(e) =>
                      handleChangeQuestion(idx, "question", e.target.value)
                    }
                    className="w-full border border-slate-300 rounded-lg p-3 mb-4 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />

                  <div className="space-y-2 mb-4">
                    {q.options.map((choice, cIdx) => {
                      const isSelected = q.answers.includes(cIdx);
                      return (
                        <div
                          key={cIdx}
                          className="flex items-center gap-3 group"
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {
                              let newAnswer = [...q.answers];
                              if (isSelected)
                                newAnswer = newAnswer.filter((a) => a !== cIdx);
                              else newAnswer.push(cIdx);
                              handleChangeQuestion(idx, "answers", newAnswer);
                            }}
                            className="w-5 h-5 rounded border-slate-300 text-blue-600 cursor-pointer"
                          />

                          <input
                            type="text"
                            placeholder={`Lựa chọn ${String.fromCharCode(
                              65 + cIdx
                            )}`}
                            value={choice}
                            onChange={(e) => {
                              const newOptions = [...q.options];
                              newOptions[cIdx] = e.target.value;
                              handleChangeQuestion(idx, "options", newOptions);
                            }}
                            className="border border-slate-300 rounded-lg p-2 flex-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          />

                          {q.options.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const newOptions = q.options.filter(
                                  (_, i) => i !== cIdx
                                );
                                handleChangeQuestion(
                                  idx,
                                  "options",
                                  newOptions
                                );
                                handleChangeQuestion(
                                  idx,
                                  "answers",
                                  q.answers.filter((a) => a !== cIdx)
                                );
                              }}
                              className="p-2 opacity-0 group-hover:opacity-100 hover:bg-red-100 rounded-lg transition-all text-red-500 hover:text-red-700"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleChangeQuestion(idx, "options", [...q.options, ""])
                    }
                    className="text-blue-600 hover:text-blue-700 flex items-center gap-1 font-semibold text-sm hover:bg-blue-50 px-3 py-2 rounded-lg transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Thêm lựa chọn
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={handleAddQuestion}
              className="w-full border-2 border-dashed border-slate-300 rounded-lg p-4 flex items-center justify-center gap-2 text-blue-600 font-semibold hover:border-blue-400 hover:bg-blue-50 transition-colors"
            >
              <Plus className="w-5 h-5" /> Thêm câu hỏi
            </button>
          </div>

          <div className="flex justify-start">
            <button
              onClick={handleSave}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" /> Lưu đề thi
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
