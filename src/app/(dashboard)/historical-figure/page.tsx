"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import {
  Search,
  Grid3x3,
  List,
  Calendar,
  Clock,
  MapPin,
  BookOpen,
  ChevronRight,
} from "lucide-react";
import ReactMarkdown from "react-markdown";

interface HistoricalFigure {
  _id: string;
  name: string;
  era: string;
  birthYear?: number;
  deathYear?: number;
  basicInfo?: string;
  thumbnail: string;
}

export default function HistoricalFiguresPage() {
  const [figures, setFigures] = useState<HistoricalFigure[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${process.env.NEXT_PUBLIC_API_URL}/api/historical-figure`, {
        withCredentials: true,
      })
      .then((res) => {
        setFigures(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const filteredFigures = figures.filter(
    (figure) =>
      figure.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      figure.era.toLowerCase().includes(searchQuery.toLowerCase()) ||
      figure.basicInfo?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div>
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            NHÂN VẬT LỊCH SỬ
          </h1>
          <p className="text-gray-600 italic">
            Khám phá cuộc đời và thành tựu của các nhân vật lịch sử Việt Nam
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-100">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Tìm kiếm theo tên, thời đại, hoặc thông tin..."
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

          <div className="mt-4 flex items-center gap-4 text-sm text-gray-600">
            <span className="font-medium">
              {filteredFigures.length} nhân vật
            </span>
            {searchQuery && (
              <span className="text-blue-600">
                Kết quả tìm kiếm cho {`"${searchQuery}"`}
              </span>
            )}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600">Đang tải...</p>
          </div>
        ) : filteredFigures.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="mx-auto text-gray-300 mb-4" size={64} />
            <p className="text-gray-500 text-lg">
              {searchQuery
                ? "Không tìm thấy nhân vật phù hợp"
                : "Chưa có nhân vật nào"}
            </p>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFigures.map((figure) => (
              <Link
                key={figure._id}
                href={`historical-figure/${figure._id}`}
                className="group"
              >
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                  <div className="relative aspect-square bg-gradient-to-br from-blue-500 to-cyan-500 overflow-hidden">
                    {figure.thumbnail ? (
                      <img
                        src={`${process.env.NEXT_PUBLIC_API_URL}/historical-figures/${figure.thumbnail}`}
                        alt={figure.name}
                        className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="text-white text-6xl font-bold opacity-20">
                          {figure.name.charAt(0)}
                        </div>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  </div>

                  <div className="p-6">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                      {figure.name}
                    </h2>

                    <div className="flex items-center gap-2 text-gray-600 mb-3">
                      <MapPin size={16} className="text-blue-600" />
                      <span className="text-sm font-medium">{figure.era}</span>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-blue-600" />
                        <span className="text-sm font-bold text-gray-900">
                          {(figure.birthYear || "?") +
                            " - " +
                            (figure.deathYear || "?")}
                        </span>
                      </div>
                    </div>

                    <div className="text-gray-600 text-sm line-clamp-3 mb-4">
                      <span>
                        <ReactMarkdown>{figure.basicInfo}</ReactMarkdown>
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="flex items-center gap-1 text-blue-600 font-medium text-sm group-hover:gap-2 transition-all">
                        Xem chi tiết
                        <ChevronRight size={16} />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredFigures.map((figure) => (
              <Link
                key={figure._id}
                href={`historical-figure/${figure._id}`}
                className="group block mb-5"
              >
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-all duration-300 hover:border-blue-200">
                  <div className="flex gap-6">
                    <div className="relative w-32 h-32 flex-shrink-0 rounded-xl overflow-hidden bg-gradient-to-br from-blue-500 to-cyan-500">
                      {figure.thumbnail ? (
                        <img
                          src={`${process.env.NEXT_PUBLIC_API_URL}/historical-figures/${figure.thumbnail}`}
                          alt={figure.name}
                          className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="text-white text-4xl font-bold opacity-20">
                            {figure.name.charAt(0)}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h2 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                        {figure.name}
                      </h2>

                      <div className="flex flex-wrap items-center gap-4 mb-3">
                        <div className="flex items-center gap-2 text-gray-600">
                          <MapPin size={16} className="text-blue-600" />
                          <span className="text-sm font-medium">
                            {figure.era}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 px-4 py-1.5 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg">
                          <div className="flex items-center gap-2">
                            <Calendar size={16} className="text-blue-600" />
                            <span className="text-sm font-bold text-gray-900">
                              {(figure.birthYear || "?") +
                                " - " +
                                (figure.deathYear || "?")}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-gray-600 text-sm line-clamp-2 mb-3">
                        <span>
                          <ReactMarkdown>{figure.basicInfo}</ReactMarkdown>
                        </span>
                      </div>

                      <div className="flex items-center gap-1 text-blue-600 font-medium text-sm group-hover:gap-2 transition-all">
                        Xem chi tiết
                        <ChevronRight size={16} />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
