"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [message, setMessage] = useState("Đang xác thực...");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setMessage("Token xác thực không hợp lệ!");
      setLoading(false);
      return;
    }

    const verify = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/auth/verify-email?token=${token}`,
          { method: "GET" }
        );

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.message || "Xác thực thất bại");
        }

        setMessage("Xác thực thành công! Bạn có thể đăng nhập ngay.");
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        setMessage(
          err.message ||
            "Xác thực thất bại. Token không hợp lệ hoặc đã hết hạn."
        );
      } finally {
        setLoading(false);
      }
    };

    verify();
  }, [token]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold mb-4">Xác thực email</h1>
        <p>{loading ? "Đang xác thực..." : message}</p>
      </div>

      {!loading && (
        <Link href="/login">
          <Button>Quay về đăng nhập</Button>
        </Link>
      )}
    </div>
  );
}
