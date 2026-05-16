"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  MapPin,
  Clipboard,
  Users,
  LayoutDashboard,
  FileText,
  PersonStanding,
  ChevronLeft,
  ChevronRight,
  Trophy,
} from "lucide-react";
import { useUser } from "@/contexts/UserContext";

interface SidebarItem {
  label: string;
  icon: React.ReactNode;
  href: string;
  roles?: ("student" | "teacher" | "admin")[];
}

interface StudyTip {
  title: string;
  content: string;
}

const sidebarItems: SidebarItem[] = [
  {
    label: "Dashboard",
    icon: <LayoutDashboard size={20} />,
    href: "/dashboard",
    roles: ["student", "teacher"],
  },
  {
    label: "Thẻ ghi nhớ",
    icon: <BookOpen size={20} />,
    href: "/flashcards",
    roles: ["student", "teacher"],
  },
  {
    label: "Kho học liệu",
    icon: <FileText size={20} />,
    href: "/lessons",
    roles: ["student", "teacher"],
  },
  {
    label: "Nhân vật lịch sử",
    icon: <PersonStanding size={20} />,
    href: "/historical-figure",
    roles: ["student", "teacher"],
  },
  {
    label: "Bản đồ tương tác",
    icon: <MapPin size={20} />,
    href: "/maps/dien-bien-phu",
    roles: ["student", "teacher"],
  },
  {
    label: "Kiểm tra",
    icon: <Clipboard size={20} />,
    href: "/exam",
    roles: ["teacher"],
  },
  {
    label: "Nhóm học",
    icon: <Users size={20} />,
    href: "/groups",
    roles: ["student", "teacher"],
  },
  {
    label: "Thành tựu",
    icon: <Trophy size={20} />,
    href: "/achievement",
    roles: ["student"],
  },
];

const studyTips: StudyTip[] = [
  {
    title: "🎯 Mục tiêu nhỏ, hiệu quả lớn",
    content:
      "Đặt mục tiêu học tập nhỏ mỗi ngày giúp bạn duy trì thói quen tốt và tiến bộ đều đặn.",
  },
  {
    title: "📚 Ôn tập thông minh",
    content:
      "Thay vì học vẹt, hãy ghi chú lại và tự giải thích nội dung theo cách hiểu của bạn.",
  },
  {
    title: "🧠 Kỹ thuật Pomodoro",
    content:
      "Học 25 phút, nghỉ 5 phút. Sau 4 chu kỳ, nghỉ dài 15-30 phút để tăng hiệu suất.",
  },
  {
    title: "💡 Học bằng Flashcard",
    content:
      "Dùng Flashcard để ôn lại kiến thức cũ và kiểm tra khả năng ghi nhớ nhanh chóng.",
  },
  {
    title: "🔥 Kiên trì mỗi ngày",
    content:
      "Chỉ cần 15 phút học tập mỗi ngày cũng giúp bạn tiến xa hơn nhiều người khác.",
  },
  {
    title: "🤝 Học cùng bạn bè",
    content:
      "Thảo luận nhóm giúp bạn hiểu sâu hơn và nhìn vấn đề từ nhiều góc độ khác nhau.",
  },
  {
    title: "🕓 Học đúng thời điểm",
    content:
      "Buổi sáng là thời điểm não bộ minh mẫn nhất – hãy học phần khó vào lúc này!",
  },
];

export default function Sidebar({
  collapsed,
  setCollapsed,
}: {
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
}) {
  const [tip, setTip] = useState<StudyTip | null>(null);
  const pathname = usePathname();
  const { user } = useUser();
  const role = user?.role;

  // Chọn ngẫu nhiên 1 mẹo mỗi khi load trang
  useEffect(() => {
    const randomTip = studyTips[Math.floor(Math.random() * studyTips.length)];
    setTip(randomTip);
  }, []);

  const currentRole = (role ?? "student") as "student" | "teacher" | "admin";
  const filteredItems = sidebarItems.filter(
    (item) => !item.roles || item.roles.includes(currentRole)
  );

  return (
    <aside
      className={`fixed top-16 left-0 z-20 bg-white border-r border-gray-200 h-[calc(100vh-4rem)] transition-all duration-300 ease-in-out shadow-sm ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Nút thu gọn/mở rộng */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-6 bg-white border border-gray-200 text-gray-600 rounded-full p-1.5 shadow-md hover:shadow-lg hover:scale-110 transition-all duration-200 z-10 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200"
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      <div className="flex flex-col h-full pt-6 pb-4">
        <nav className="flex-1 overflow-y-auto px-3 space-y-1">
          {filteredItems.map((item, index) => {
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href) ||
                  (item.href === "/flashcards" && pathname.startsWith("/quiz"));

            return (
              <Link
                key={index}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative overflow-hidden font-bold ${
                  isActive
                    ? "bg-blue-500 text-white shadow-md"
                    : "text-black hover:bg-gray-100"
                } ${collapsed ? "justify-center" : ""}`}
                title={collapsed ? item.label : undefined}
              >
                {item.icon}
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Card mẹo học tập */}
        {!collapsed && tip && (
          <div className="px-6 py-4 border-t border-gray-200">
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-100">
              <h3 className="font-semibold text-sm text-gray-900 mb-1">
                {tip.title}
              </h3>
              <p className="text-xs text-gray-600">{tip.content}</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
