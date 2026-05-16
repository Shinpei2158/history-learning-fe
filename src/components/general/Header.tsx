"use client";

import axios from "axios";
import {
  Bell,
  Settings,
  LogOut,
  Zap,
  Coins,
  ChevronDown,
  User,
} from "lucide-react";
import { useState } from "react";

interface HeaderProps {
  user?: {
    fullName?: string;
    email?: string;
    avatar?: {
      name: string;
    };
    frame?: {
      name: string;
    };
    point?: number;
    exp?: number;
  };
}

export default function Header({ user }: HeaderProps) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = async () => {
    try {
      const res = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/logout`,
        {},
        { withCredentials: true }
      );
      console.log(res.data.message); // "Đăng xuất thành công"
      window.location.href = "/login";
    } catch (err: any) {
      console.error(
        "Logout thất bại:",
        err.response?.data?.message || err.message
      );
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 h-16 fixed top-0 right-0 left-0 z-40 shadow-sm">
      <div className="h-full px-6 flex items-center justify-between">
        {/* Logo */}
        <div className="items-center">
          <img
            src="/logo.png"
            alt="Prometheus Logo"
            className="h-16 w-40 object-contain"
          />
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          <div className="flex flex-row gap-2">
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
              <Zap className="w-4 h-4 text-yellow-500" />
              <span className="font-semibold">{user?.exp ?? 0}</span>
              <span>kinh nghiệm</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
              <Coins className="w-4 h-4 text-yellow-500" />
              <span className="font-semibold">{user?.point ?? 0}</span>
              <span>điểm</span>
            </div>
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowUserMenu(false);
              }}
              className="relative p-2.5 hover:bg-gray-100 rounded-xl transition-all duration-200 group"
            >
              <Bell
                size={20}
                className="text-gray-600 group-hover:text-blue-600 transition-colors"
              />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            </button>

            {showNotifications && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setShowNotifications(false)}
                ></div>
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-40 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <h3 className="font-semibold text-gray-900">Thông báo</h3>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    <div className="px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors">
                      <p className="text-sm text-gray-600">
                        Chưa có thông báo mới
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Settings */}
          <button className="p-2.5 hover:bg-gray-100 rounded-xl transition-all duration-200 group">
            <Settings
              size={20}
              className="text-gray-600 group-hover:text-blue-600 transition-colors group-hover:rotate-90 duration-300"
            />
          </button>

          {/* User Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 p-2.5 hover:bg-gray-100 rounded-xl transition-all duration-200"
            >
              <span>
                <User />
              </span>
              <ChevronDown className="w-4 h-4 text-gray-600" />
            </button>

            {showUserMenu && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setShowUserMenu(false)}
                ></div>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-40 animate-in fade-in slide-in-from-top-2 duration-200">
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={16} />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
