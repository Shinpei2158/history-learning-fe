"use client";

import { Heart, Mail, Phone } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About Section */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Về chúng tôi</h3>
            <p className="text-sm text-gray-600">
              Nền tảng học tập trực tuyến giúp bạn nâng cao kiến thức và kỹ năng
              một cách hiệu quả.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Liên kết nhanh</h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="#help"
                  className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Trợ giúp
                </a>
              </li>
              <li>
                <a
                  href="#terms"
                  className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Điều khoản sử dụng
                </a>
              </li>
              <li>
                <a
                  href="#privacy"
                  className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Chính sách bảo mật
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Liên hệ</h3>
            <ul className="space-y-2">
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <Mail size={16} />
                support@example.com
              </li>
              <li className="flex items-center gap-2 text-sm text-gray-600">
                <Phone size={16} />
                +84 123 456 789
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-600">
              © {currentYear} Dashboard. All rights reserved.
            </p>
            <p className="text-sm text-gray-600 flex items-center gap-1">
              Made with{" "}
              <Heart size={16} className="text-red-500 fill-red-500" /> by Your
              Team
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
