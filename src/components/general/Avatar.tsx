"use client";

interface AvatarProps {
  avatar?: string;
  frame?: string;
  size?: number; // kích thước (px)
}

export default function AvatarWithFrame({
  avatar,
  frame,
  size = 128,
}: AvatarProps) {
  return (
    <div
      className="relative"
      style={{
        width: `${size}px`,
        height: `${size}px`,
      }}
    >
      {/* Avatar (nằm dưới) */}
      <img
        src={`${process.env.NEXT_PUBLIC_API_URL}/avatars/${avatar}`}
        alt="Avatar"
        className="absolute inset-0 w-full h-full object-cover rounded-xl"
      />

      {/* Frame (nằm trên, scale đúng theo container) */}
      {frame && (
        <img
          src={`${process.env.NEXT_PUBLIC_API_URL}/frames/${frame}`}
          alt="Frame"
          className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          style={{ transform: "scale(1.4)" }}
        />
      )}
    </div>
  );
}
