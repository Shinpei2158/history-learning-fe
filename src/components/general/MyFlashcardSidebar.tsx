"use client";

import Link from "next/link";
import { Edit, Trash2, BookOpen, Plus } from "lucide-react";
import axios from "axios";

export interface Flashcard {
  _id: string;
  title: string;
  questions: { question: string }[];
}

interface MyFlashcardsSidebarProps {
  myFlashcards: Flashcard[];
  onDelete?: (id: string) => void;
  showCreateButton?: boolean;
}

export default function MyFlashcardsSidebar({
  myFlashcards,
  onDelete,
  showCreateButton = false,
}: MyFlashcardsSidebarProps) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
          <BookOpen className="text-white" size={20} />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Thẻ ghi nhớ của tôi</h2>
      </div>

      {showCreateButton && (
        <Link
          href="/flashcards/create-edit"
          className="w-full mb-4 border-2 border-dashed border-blue-300 rounded-xl p-4 flex items-center justify-center gap-2 hover:bg-blue-50 hover:border-blue-400 transition-all duration-200 group"
        >
          <div className="w-8 h-8 rounded-lg bg-blue-100 group-hover:bg-blue-200 flex items-center justify-center transition-colors">
            <Plus className="w-5 h-5 text-blue-600" />
          </div>
          <span className="font-medium text-blue-600">Tạo Flashcard Mới</span>
        </Link>
      )}

      <div className="w-full space-y-3 max-h-[320px] overflow-y-auto pr-2 custom-scrollbar">
        {myFlashcards.length === 0 ? (
          <div className="text-center py-8">
            <BookOpen className="mx-auto text-gray-300 mb-3" size={40} />
            <p className="text-sm text-gray-500">Bạn chưa tạo bộ thẻ nào nào</p>
          </div>
        ) : (
          myFlashcards.map((fc) => (
            <div
              key={fc._id}
              className="border border-gray-200 rounded-xl p-4 hover:shadow-md hover:border-blue-200 transition-all duration-200 bg-gradient-to-br from-white to-blue-50/30"
            >
              <div className="flex justify-between items-start gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                    {fc.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <BookOpen size={14} />
                    <span>{fc.questions.length} câu hỏi</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    href={`/flashcards/create-edit?id=${fc._id}`}
                    className="p-2 rounded-lg text-blue-600 hover:bg-blue-100 transition-colors"
                    title="Chỉnh sửa"
                  >
                    <Edit className="w-4 h-4" />
                  </Link>

                  <button
                    onClick={async () => {
                      if (!confirm("Bạn có chắc muốn xóa flashcard này không?"))
                        return;
                      try {
                        await axios.delete(
                          `${process.env.NEXT_PUBLIC_API_URL}/api/flashcards/${fc._id}`,
                          { withCredentials: true }
                        );
                        if (onDelete) onDelete(fc._id);
                      } catch (err) {
                        console.error(err);
                        alert("Có lỗi khi xóa flashcard");
                      }
                    }}
                    className="p-2 rounded-lg text-red-500 hover:bg-red-100 transition-colors"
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
  );
}
