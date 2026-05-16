"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Plus, Trash2, Upload, X, Check, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import MyFlashcardsSidebar from "@/components/general/MyFlashcardSidebar";
import { useRouter, useSearchParams } from "next/navigation";
import { useUser } from "@/contexts/UserContext";
import BackButton from "@/components/general/BackButton";

export enum Grade {
  GRADE_6 = "grade_6",
  GRADE_7 = "grade_7",
  GRADE_8 = "grade_8",
  GRADE_9 = "grade_9",
  GENERAL = "general",
}

interface Question {
  question: string;
  options: string[];
  answer: number[];
}

interface Flashcard {
  _id: string;
  title: string;
  grade: Grade;
  isPublished: boolean;
  description?: string;
  questions: Question[];
  userId: string;
}

export default function CreateEditFlashcardPage() {
  const searchParams = useSearchParams();
  const flashcardId = searchParams.get("id");
  const router = useRouter();

  const [myFlashcards, setMyFlashcards] = useState<Flashcard[]>([]);
  const [selectedFlashcard, setSelectedFlashcard] = useState<Flashcard | null>(
    null
  );
  const [title, setTitle] = useState("");
  const [grade, setGrade] = useState<Grade>(Grade.GENERAL);
  const [description, setDescription] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);

  const [showImportModal, setShowImportModal] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importTitle, setImportTitle] = useState("");
  const [importDescription, setImportDescription] = useState("");
  const [importGrade, setImportGrade] = useState<Grade>(Grade.GENERAL);
  const [importIsPublished, setImportIsPublished] = useState(false);

  const { user } = useUser();
  const role = user?.role || "student";

  useEffect(() => {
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

    const fetchFlashcardById = async (id: string) => {
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/flashcards/${id}`,
          {
            withCredentials: true,
          }
        );
        const fc: Flashcard = res.data;
        if (fc) {
          setSelectedFlashcard(fc);
          setTitle(fc.title);
          setGrade(fc.grade);
          setDescription(fc.description || "");
          setIsPublished(fc.isPublished);
          setQuestions(fc.questions || []);
        } else {
          toast.error("Flashcard không tồn tại");
        }
      } catch (err) {
        console.error(err);
        toast.error("Lỗi khi tải flashcard");
      }
    };

    fetchMyFlashcards();
    if (flashcardId) fetchFlashcardById(flashcardId);
  }, [flashcardId]);

  const handleAddQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        question: "",
        options: ["", "", "", ""],
        answer: [],
      },
    ]);
  };

  const handleRemoveQuestion = (index: number) => {
    setQuestions((prev) =>
      prev.filter((_, i) => i !== index).map((q, i) => ({ ...q, order: i + 1 }))
    );
  };

  const handleChangeQuestion = (
    index: number,
    field: keyof Question,
    value: string | string[] | number[]
  ) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, [field]: value } : q))
    );
  };

  const handleSave = async () => {
    const error = validateFlashcard();
    if (error) {
      toast.error(error);
      return;
    }
    try {
      const payload = {
        id: selectedFlashcard?._id,
        title,
        grade,
        description,
        isPublished,
        type: role === "teacher" ? "multiple" : "single",
        questions,
      };

      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/flashcards/upsert`,
        payload,
        {
          withCredentials: true,
        }
      );
      const savedFlashcard: Flashcard = res.data;

      toast.success("Lưu flashcard thành công");

      if (!selectedFlashcard) {
        setMyFlashcards((prev) => [savedFlashcard, ...prev]);
        setSelectedFlashcard(savedFlashcard);
      } else {
        setMyFlashcards((prev) =>
          prev.map((fc) =>
            fc._id === savedFlashcard._id ? savedFlashcard : fc
          )
        );
        setSelectedFlashcard(savedFlashcard);
      }
    } catch (err) {
      console.error(err);
      toast.error("Có lỗi khi lưu flashcard");
    }
  };

  const handleImportFlashcard = async () => {
    if (!importFile) {
      toast.error("Vui lòng chọn file Excel");
      return;
    }
    if (!importTitle.trim()) {
      toast.error("Vui lòng nhập tiêu đề");
      return;
    }

    const formData = new FormData();
    formData.append("file", importFile);
    formData.append("title", importTitle);
    formData.append("description", importDescription);
    formData.append("grade", importGrade);
    formData.append("isPublished", String(importIsPublished));

    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/flashcards/import-excel`,
        formData,
        {
          withCredentials: true,
        }
      );

      toast.success("Import flashcard thành công!");
      setMyFlashcards((prev) => [res.data, ...prev]);
      setShowImportModal(false);
      setImportFile(null);
      setImportTitle("");
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "Import thất bại");
    }
  };

  const validateFlashcard = (): string | null => {
    if (!title.trim()) return "Tiêu đề flashcard không được để trống.";
    if (questions.length === 0) return "Flashcard phải có ít nhất 1 câu hỏi.";

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question.trim()) return `Câu hỏi ${i + 1} không được để trống.`;
      if (q.options.length < 1)
        return `Câu hỏi ${i + 1} phải có ít nhất 1 lựa chọn.`;

      for (let c = 0; c < q.options.length; c++) {
        if (!q.options[c].trim())
          return `Câu hỏi ${i + 1}: lựa chọn ${String.fromCharCode(
            65 + c
          )} không được để trống.`;
      }

      if (q.answer.length === 0)
        return `Câu hỏi ${i + 1} phải có ít nhất 1 đáp án đúng.`;

      if (role === "student" && q.answer.length > 1)
        return `Sinh viên chỉ được chọn 1 đáp án đúng ở câu ${i + 1}.`;

      for (const ans of q.answer) {
        if (ans < 0 || ans >= q.options.length)
          return `Câu hỏi ${i + 1}: chỉ số đáp án không hợp lệ.`;
      }
    }
    return null;
  };

  return (
    <div className="pt-6">
      <BackButton />
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-6 max-w-7xl mx-auto">
        <div className="lg:col-span-2 space-y-3">
          <MyFlashcardsSidebar
            myFlashcards={myFlashcards}
            onDelete={(id) =>
              setMyFlashcards((prev) => prev.filter((f) => f._id !== id))
            }
          />

          <button
            onClick={() => {
              setSelectedFlashcard(null);
              setTitle("");
              setDescription("");
              setGrade(Grade.GENERAL);
              setIsPublished(false);
              setQuestions([]);
            }}
            className="w-full bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-center gap-2 hover:bg-slate-50 hover:border-blue-300 transition-colors font-medium text-slate-700"
          >
            <Plus className="w-5 h-5" /> Tạo mới
          </button>

          {role === "teacher" && (
            <button
              onClick={() => setShowImportModal(true)}
              className="w-full bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-center gap-2 hover:bg-emerald-50 hover:border-emerald-300 transition-colors font-medium text-slate-700"
            >
              <Upload className="w-5 h-5" /> Import Excel
            </button>
          )}
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">
              {selectedFlashcard
                ? "Chỉnh sửa Thẻ ghi nhớ"
                : "Tạo Thẻ ghi nhớ mới"}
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
                  placeholder="Nhập tiêu đề flashcard..."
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
                  placeholder="Nhập mô tả flashcard..."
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
                    <option value={Grade.GRADE_6}>Lớp 6</option>
                    <option value={Grade.GRADE_7}>Lớp 7</option>
                    <option value={Grade.GRADE_8}>Lớp 8</option>
                    <option value={Grade.GRADE_9}>Lớp 9</option>
                    <option value={Grade.GENERAL}>Chung</option>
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
                      const isSelected = q.answer.includes(cIdx);
                      return (
                        <div
                          key={cIdx}
                          className="flex items-center gap-3 group"
                        >
                          <div className="flex items-center gap-2">
                            {role === "teacher" ? (
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {
                                  let newAnswer = [...q.answer];
                                  if (isSelected)
                                    newAnswer = newAnswer.filter(
                                      (a) => a !== cIdx
                                    );
                                  else newAnswer.push(cIdx);
                                  handleChangeQuestion(
                                    idx,
                                    "answer",
                                    newAnswer
                                  );
                                }}
                                className="w-5 h-5 rounded border-slate-300 text-blue-600 cursor-pointer"
                              />
                            ) : (
                              <input
                                type="radio"
                                name={`question-${idx}`}
                                checked={isSelected}
                                onChange={() =>
                                  handleChangeQuestion(idx, "answer", [cIdx])
                                }
                                className="w-5 h-5 border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500 cursor-pointer"
                              />
                            )}
                          </div>

                          <input
                            type="text"
                            placeholder={`Lựa chọn ${String.fromCharCode(
                              65 + cIdx
                            )}`}
                            value={choice}
                            onChange={(e) => {
                              const newoptions = [...q.options];
                              newoptions[cIdx] = e.target.value;
                              handleChangeQuestion(idx, "options", newoptions);
                            }}
                            className="border border-slate-300 rounded-lg p-2 flex-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                          />

                          {q.options.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const newoptions = q.options.filter(
                                  (_, i) => i !== cIdx
                                );
                                handleChangeQuestion(
                                  idx,
                                  "options",
                                  newoptions
                                );
                                handleChangeQuestion(
                                  idx,
                                  "answer",
                                  q.answer.filter((a) => a !== cIdx)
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
              <Check className="w-5 h-5" /> Lưu Flashcard
            </button>
          </div>
        </div>
      </div>

      {showImportModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md space-y-6 p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">
                Import từ Excel
              </h2>
              <button
                onClick={() => setShowImportModal(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-2">
                  Tiêu đề
                </label>
                <input
                  type="text"
                  value={importTitle}
                  onChange={(e) => setImportTitle(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="Nhập tiêu đề..."
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-2">
                  Mô tả (tùy chọn)
                </label>
                <textarea
                  value={importDescription}
                  onChange={(e) => setImportDescription(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  rows={2}
                  placeholder="Nhập mô tả..."
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-2">
                  Lớp
                </label>
                <select
                  value={importGrade}
                  onChange={(e) => setImportGrade(e.target.value as Grade)}
                  className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                >
                  <option value={Grade.GRADE_6}>Lớp 6</option>
                  <option value={Grade.GRADE_7}>Lớp 7</option>
                  <option value={Grade.GRADE_8}>Lớp 8</option>
                  <option value={Grade.GRADE_9}>Lớp 9</option>
                  <option value={Grade.GENERAL}>Chung</option>
                </select>
              </div>

              <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg hover:bg-slate-50 transition-colors">
                <input
                  type="checkbox"
                  checked={importIsPublished}
                  onChange={(e) => setImportIsPublished(e.target.checked)}
                  className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                />
                <span className="font-semibold text-slate-700">Công khai</span>
              </label>

              <div>
                <label className="block font-semibold text-slate-700 mb-2">
                  Chọn file Excel
                </label>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                  className="w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                onClick={() => setShowImportModal(false)}
                className="px-4 py-2 border border-slate-300 rounded-lg font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleImportFlashcard}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition-colors"
              >
                Import
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
