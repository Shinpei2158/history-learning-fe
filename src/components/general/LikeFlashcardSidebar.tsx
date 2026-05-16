"use client";

import Link from "next/link";
import { Heart, BookOpen } from "lucide-react";

interface Question {
  order: number;
  question: string;
  options: string[];
  answer: number[];
}

export interface Flashcard {
  _id: string;
  title: string;
  questions: Question[];
}

interface LikedFlashcardsSidebarProps {
  likedFlashcards: Flashcard[];
}

export default function LikedFlashcardsSidebar({
  likedFlashcards,
}: LikedFlashcardsSidebarProps) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center">
          <Heart className="text-white" size={20} fill="white" />
        </div>
        <h2 className="text-xl font-bold text-gray-900">Đã yêu thích</h2>
      </div>

      <div className="space-y-3 max-h-[320px] overflow-y-auto pr-2 custom-scrollbar">
        {likedFlashcards.length === 0 ? (
          <div className="text-center py-8">
            <Heart className="mx-auto text-gray-300 mb-3" size={40} />
            <p className="text-sm text-gray-500">
              Bạn chưa yêu thích bộ thẻ ghi nhớ nào
            </p>
          </div>
        ) : (
          likedFlashcards.map((fc) => (
            <Link
              key={fc._id}
              href={`/flashcards/${fc._id}`}
              className="block group"
            >
              <div className="border border-gray-200 rounded-xl p-4 hover:shadow-md hover:border-red-200 transition-all duration-200 bg-gradient-to-br from-white to-red-50/30">
                <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-red-600 transition-colors">
                  {fc.title}
                </h3>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <BookOpen size={14} />
                  <span>{fc.questions.length} câu hỏi</span>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
