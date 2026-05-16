"use client";

import Header from "@/components/general/Header";
import Sidebar from "@/components/general/Sidebar";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import axios from "axios";
import UserContext from "@/contexts/UserContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`,
          {
            withCredentials: true,
          }
        );
        setUser(res.data);
      } catch (err) {
        console.error("Không lấy được user:", err);
        router.push("/");
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [router]);

  if (loading) return <p className="p-6">Đang tải...</p>;
  if (!user) return null;

  return (
    <UserContext.Provider value={{ user, setUser }}>
      <div className="min-h-screen flex flex-col">
        <Header user={user} />

        <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

        {/* Chừa khoảng trống bằng sidebar */}
        <main
          className={`flex-1 overflow-y-auto pt-10 transition-all duration-300 ${
            collapsed ? "ml-20" : "ml-64"
          } min-h-screen bg-white p-6 mt-4`}
        >
          {children}
        </main>
      </div>
    </UserContext.Provider>
  );
}
