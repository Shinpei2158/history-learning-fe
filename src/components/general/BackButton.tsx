"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
  href?: string; // Nếu có, sẽ push đến link này thay vì back()
  label?: string; // Tùy chọn, mặc định là "Quay lại"
  className?: string; // Cho phép thêm class ngoài
}

export default function BackButton({
  href,
  label = "Quay lại",
  className = "",
}: BackButtonProps) {
  const router = useRouter();

  const handleClick = () => {
    if (href) router.push(href);
    else router.back();
  };

  return (
    <button
      onClick={handleClick}
      className={`flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors mb-6 group ${className}`}
    >
      <ArrowLeft
        size={20}
        className="group-hover:-translate-x-1 transition-transform"
      />
      <span className="font-medium">{label}</span>
    </button>
  );
}
