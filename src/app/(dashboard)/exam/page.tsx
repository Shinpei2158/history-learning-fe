"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import {
  PlusCircle,
  BookOpen,
  Eye,
  EyeOff,
  Loader2,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useUser } from "@/contexts/UserContext";

enum Grade {
  GRADE_6 = "grade_6",
  GRADE_7 = "grade_7",
  GRADE_8 = "grade_8",
  GRADE_9 = "grade_9",
  GENERAL = "general",
}

interface ExamBank {
  _id: string;
  title: string;
  grade: Grade;
  totalQuestions: number;
  isPublished: boolean;
  createdAt: string;
  description?: string;
}

const gradeColorMap: Record<
  Grade,
  { bg: string; text: string; border: string }
> = {
  [Grade.GRADE_6]: {
    bg: "bg-purple-50",
    text: "text-purple-700",
    border: "border-purple-200",
  },
  [Grade.GRADE_7]: {
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-200",
  },
  [Grade.GRADE_8]: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
  },
  [Grade.GRADE_9]: {
    bg: "bg-orange-50",
    text: "text-orange-700",
    border: "border-orange-200",
  },
  [Grade.GENERAL]: {
    bg: "bg-slate-50",
    text: "text-slate-700",
    border: "border-slate-200",
  },
};

const gradeLabels: Record<Grade, string> = {
  [Grade.GRADE_6]: "Lớp 6",
  [Grade.GRADE_7]: "Lớp 7",
  [Grade.GRADE_8]: "Lớp 8",
  [Grade.GRADE_9]: "Lớp 9",
  [Grade.GENERAL]: "Chung",
};

export default function ExamBankPage() {
  const [banks, setBanks] = useState<ExamBank[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { user } = useUser();

  useEffect(() => {
    const fetchBanks = async () => {
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/exam/me`,
          { withCredentials: true }
        );
        setBanks(res.data);
      } catch (err) {
        console.error("Lỗi khi tải kho đề:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBanks();
  }, []);

  const handleCreate = () => {
    router.push("/exam/create-edit");
  };

  const handleViewDetail = (id: string) => {
    router.push(`/exam/create-edit?id=${id}`);
  };

  return (
    <div>
      {/* Header Section */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3 text-slate-900">
                KHO ĐỀ THI
              </h1>
              <p className="text-slate-600 text-sm mt-2 italic">
                Quản lý và tạo các bộ đề thi cho nhóm học của bạn
              </p>
            </div>
            {user?.role === "teacher" && (
              <Button
                onClick={handleCreate}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all"
                size="lg"
              >
                <PlusCircle size={20} /> Tạo kho đề mới
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="max-w-7xl mx-auto px-6 py-10">
        {loading ? (
          <div className="flex flex-col justify-center items-center h-64">
            <Loader2 className="animate-spin text-blue-600 mb-3" size={40} />
            <p className="text-slate-600 font-medium">Đang tải kho đề...</p>
          </div>
        ) : banks.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-slate-300">
            <BookOpen className="text-slate-400 mx-auto mb-4" size={48} />
            <p className="text-slate-600 text-lg font-medium">
              Chưa có kho đề nào
            </p>
            <p className="text-slate-500 text-sm mt-2">
              Hãy tạo kho đề mới để bắt đầu
            </p>
          </div>
        ) : (
          <>
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium">
                      Tổng kho đề
                    </p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">
                      {banks.length}
                    </p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <BookOpen className="text-blue-600" size={24} />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium">
                      Đã công bố
                    </p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">
                      {banks.filter((b) => b.isPublished).length}
                    </p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <Eye className="text-green-600" size={24} />
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium">
                      Tổng câu hỏi
                    </p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">
                      {banks.reduce((sum, b) => sum + b.totalQuestions, 0)}
                    </p>
                  </div>
                  <div className="p-3 bg-orange-50 rounded-lg">
                    <FileText className="text-orange-600" size={24} />
                  </div>
                </div>
              </div>
            </div>

            {/* Exam Banks Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {banks.map((bank) => {
                const colors = gradeColorMap[bank.grade];
                return (
                  <Card
                    key={bank._id}
                    onClick={() => handleViewDetail(bank._id)}
                    className="cursor-pointer border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 group"
                  >
                    <div className="p-6 flex flex-col h-full justify-between">
                      {/* Header with Grade Badge and Status */}
                      <div className="flex justify-between items-start gap-4 mb-4">
                        <div className="flex-1">
                          <h2 className="font-bold text-lg text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                            {bank.title}
                          </h2>
                        </div>
                        {bank.isPublished ? (
                          <div className="px-3 py-1.5 bg-green-100 text-green-700 text-xs font-semibold rounded-full flex items-center gap-1 flex-shrink-0">
                            <Eye size={14} /> Công bố
                          </div>
                        ) : (
                          <div className="px-3 py-1.5 bg-slate-100 text-slate-600 text-xs font-semibold rounded-full flex items-center gap-1 flex-shrink-0">
                            <EyeOff size={14} /> Nháp
                          </div>
                        )}
                      </div>

                      {/* Description */}
                      <p className="text-slate-600 text-sm line-clamp-3 leading-relaxed mb-4">
                        {bank.description || "Không có mô tả"}
                      </p>

                      {/* Grade Badge */}
                      <div
                        className={`inline-block px-4 py-2 rounded-xl text-sm font-semibold ${colors.bg} ${colors.text} bg-opacity-20 mb-4`}
                      >
                        {gradeLabels[bank.grade]}
                      </div>

                      {/* Stats Footer */}
                      <div className="flex items-center justify-between text-slate-600 text-sm border-t border-slate-200 pt-3 mt-auto">
                        <div className="flex items-center gap-2">
                          <FileText size={16} className="text-blue-500" />
                          <span className="font-medium">
                            {bank.totalQuestions} câu hỏi
                          </span>
                        </div>
                        <span className="text-xs text-slate-500">
                          {new Date(bank.createdAt).toLocaleDateString("vi-VN")}
                        </span>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
