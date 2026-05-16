"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import {
  Calendar,
  Clock,
  BookOpen,
  Award,
  MapPin,
  ChevronRight,
  ArrowLeft,
  Star,
  Sparkles,
  Info,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useRef } from "react";
import BackButton from "@/components/general/BackButton";

interface LifeStageContent {
  stage: string;
  title?: string;
  description: string;
  startYear?: number;
  endYear?: number;
}

interface HistoricalFigure {
  _id: string;
  name: string;
  era: string;
  birthYear?: number;
  deathYear?: number;
  basicInfo?: string;
  lifeStages: LifeStageContent[];
  thumbnail: string;
}

const stageIcons: Record<string, React.ReactNode> = {
  childhood: <Sparkles size={24} className="text-white drop-shadow-lg" />,
  youth: <BookOpen size={24} className="text-white drop-shadow-lg" />,
  career: <Award size={24} className="text-white drop-shadow-lg" />,
  later_life: <Clock size={24} className="text-white drop-shadow-lg" />,
  legacy: <Star size={24} className="text-white drop-shadow-lg" />,
};

const stageColors: Record<string, string> = {
  childhood: "from-purple-500 to-pink-500",
  youth: "from-blue-500 to-cyan-500",
  career: "from-amber-500 to-orange-500",
  later_life: "from-red-500 to-rose-500",
  legacy: "from-yellow-500 to-amber-500",
};

const stageRingClasses: Record<string, string> = {
  childhood: "ring-purple-500",
  youth: "ring-blue-500",
  career: "ring-amber-500",
  later_life: "ring-red-500",
  legacy: "ring-yellow-500",
};

export default function HistoricalFigureDetail() {
  const { id } = useParams();
  const router = useRouter();
  const [figure, setFigure] = useState<HistoricalFigure | null>(null);
  const [activeStage, setActiveStage] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!id) return;
    const fetchFigure = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/historical-figure/${id}`,
          { withCredentials: true }
        );
        setFigure(res.data);
      } catch (err) {
        console.error("Lỗi khi fetch nhân vật:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFigure();
  }, [id]);

  if (loading) return <p className="text-center mt-10">Đang tải...</p>;
  if (!figure)
    return <p className="text-center mt-10">Không tìm thấy nhân vật.</p>;

  return (
    <div>
      <div className="max-w-7xl mx-auto px-6 py-8">
        <BackButton />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* SIDEBAR */}
          <div className="lg:col-span-1">
            <div className="sticky top-6 space-y-6">
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                <div className="relative h-80 bg-gradient-to-br from-blue-500 to-cyan-500 overflow-hidden">
                  {figure.thumbnail ? (
                    <img
                      src={`${process.env.NEXT_PUBLIC_API_URL}/historical-figures/${figure.thumbnail}`}
                      alt={figure.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="text-white text-6xl font-bold opacity-20">
                        {figure.name.charAt(0)}
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                    <h1 className="text-3xl font-bold mb-2 drop-shadow-lg">
                      {figure.name}
                    </h1>
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin size={16} />
                      <span className="drop-shadow">{figure.era}</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex items-center gap-x-2 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl border border-blue-100">
                    <Calendar className="text-blue-600" size={20} />
                    <span className="text-lg font-bold text-gray-900">
                      {(figure.birthYear || "?") +
                        " - " +
                        (figure.deathYear || "?")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <BookOpen size={20} className="text-blue-600" />
                  Các giai đoạn cuộc đời
                </h3>
                <div className="space-y-2">
                  {figure.lifeStages?.map((stage, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setActiveStage(idx);
                        stageRefs.current[idx]?.scrollIntoView({
                          behavior: "smooth",
                          block: "center",
                        });
                      }}
                      className={`w-full text-left p-3 rounded-xl transition-all duration-200 flex items-center gap-3 group ${
                        activeStage === idx
                          ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md"
                          : "hover:bg-gray-100 text-gray-700"
                      }`}
                    >
                      <div
                        className={`flex-shrink-0 w-10 h-10 rounded-xl p-[2px] flex items-center justify-center transition-all duration-200 ${
                          activeStage === idx
                            ? `bg-gradient-to-br ${stageColors[stage.stage]}`
                            : `bg-gradient-to-br ${
                                stageColors[stage.stage]
                              } bg-opacity-30`
                        }`}
                      >
                        <div className="w-full h-full rounded-lg flex items-center justify-center">
                          <div className="text-white">
                            {stageIcons[stage.stage]}
                          </div>
                        </div>
                      </div>
                      <span className="flex-1 font-medium text-sm">
                        <ReactMarkdown>
                          {stage.title || stage.stage}
                        </ReactMarkdown>
                      </span>
                      <ChevronRight
                        size={16}
                        className={`flex-shrink-0 transition-transform ${
                          activeStage === idx ? "translate-x-1" : ""
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* MAIN CONTENT */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <Info className="text-white" size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Tổng quan
                  </h2>
                  <p className="text-sm text-gray-500">
                    Giới thiệu về nhân vật
                  </p>
                </div>
              </div>
              <div className="prose max-w-none text-gray-700">
                <ReactMarkdown
                  components={{
                    p: ({ ...props }) => (
                      <p className="indent-6 mb-3" {...props} />
                    ),
                  }}
                >
                  {figure.basicInfo || ""}
                </ReactMarkdown>
              </div>
            </div>

            {figure.lifeStages?.map((stage, idx) => (
              <div
                key={idx}
                ref={(el) => {
                  stageRefs.current[idx] = el;
                }}
                className={`bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 transition-all duration-300 ${
                  activeStage === idx
                    ? `ring-2 ${stageRingClasses[stage.stage]} shadow-xl`
                    : ""
                }`}
              >
                <div
                  className={`h-2 bg-gradient-to-r ${
                    stageColors[stage.stage] || "from-gray-400 to-gray-500"
                  }`}
                ></div>
                <div className="p-8">
                  <div className="flex items-start gap-4 mb-6">
                    <div
                      className={`w-14 h-14 rounded-xl bg-gradient-to-br ${
                        stageColors[stage.stage] || "from-gray-400 to-gray-500"
                      } flex items-center justify-center flex-shrink-0 shadow-lg`}
                    >
                      {stageIcons[stage.stage] ? (
                        <div className="text-white">
                          {stageIcons[stage.stage]}
                        </div>
                      ) : (
                        <span className="text-white text-xl font-bold">
                          {idx + 1}
                        </span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">
                        {stage.title || stage.stage}
                      </h3>
                      {(stage.startYear || stage.endYear) && (
                        <div className="flex items-center gap-2 text-gray-500">
                          <Calendar size={16} />
                          <span className="text-sm font-medium">
                            {stage.startYear || "?"} - {stage.endYear || "?"}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="prose max-w-none text-gray-700">
                    <ReactMarkdown
                      components={{
                        p: ({ ...props }) => (
                          <p className="indent-6 mb-3" {...props} />
                        ),
                      }}
                    >
                      {stage.description}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
