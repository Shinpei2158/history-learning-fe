"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import axios from "axios";
import {
  BookOpen,
  Users,
  Map,
  MessageCircle,
  Brain,
  Video,
  Star,
  Clock,
  Target,
  Award,
  TrendingUp,
  CheckCircle,
  ArrowRight,
  Play,
  Quote,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function HomePage() {
  const [, setScrollY] = useState(0);
  const router = useRouter();
  const [, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`,
          { withCredentials: true }
        );
        setUser(res.data);
        router.push("/dashboard");
      } catch (err) {
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [router]);

  if (loading) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-indigo-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50 transition-all duration-300">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
              <BookOpen className="w-6 h-6 text-white" /> {/* tăng icon */}
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              PROMETHEUS
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-10">
            {["Tính năng", "Giới thiệu", "Liên hệ"].map((item) => (
              <Link
                key={item}
                href={`/${item.toLowerCase().replace(" ", "-")}`}
                className="text-xl hover:text-foreground transition-all duration-300 relative group"
              >
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-500 group-hover:w-full transition-all duration-300"></span>
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button
                variant="ghost"
                size="md"
                className="hover:bg-blue-50 text-xl"
              >
                Đăng nhập
              </Button>
            </Link>
            <Link href="/register">
              <Button
                size="md"
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-lg text-xl"
              >
                Đăng ký
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="relative z-10">
        {/* Hero Section */}
        <section className="container mx-auto px-4 py-32 text-center relative">
          <div className="max-w-5xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-full text-sm font-medium mb-8 animate-fade-in-up">
              <Sparkles className="w-4 h-4" />
              Nền tảng học tập kĩ thuật số Việt Nam
            </div>

            <h1 className="text-6xl md:text-8xl font-bold mb-8 leading-tight animate-fade-in-up animation-delay-200">
              Khám phá{" "}
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 bg-clip-text text-transparent relative">
                Lịch sử
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 to-purple-400 rounded-lg blur opacity-20 animate-pulse"></div>
              </span>
            </h1>

            <p className="text-xl text-muted-foreground mb-12 max-w-3xl mx-auto leading-relaxed animate-fade-in-up animation-delay-400">
              Nền tảng học lịch sử THCS thú vị, giúp học sinh khám phá kiến thức
              qua bài học trực quan, trò chơi và trải nghiệm tương tác
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center animate-fade-in-up animation-delay-600">
              <Link href="/register">
                <Button
                  size="lg"
                  className="text-lg px-10 py-6 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 shadow-2xl hover:shadow-blue-500/25 transition-all duration-300 group"
                >
                  Bắt đầu học ngay
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="#">
                <Button
                  variant="outline"
                  size="lg"
                  className="text-lg px-10 py-6 border-2 bg-white/50 backdrop-blur-sm hover:bg-white/80 transition-all duration-300 group"
                >
                  <Play className="mr-2 w-5 h-5 group-hover:scale-110 transition-transform" />
                  Xem demo
                </Button>
              </Link>
            </div>
          </div>

          {/* Floating Elements */}
          <div className="absolute top-20 left-10 animate-float">
            <div className="w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center shadow-lg">
              <Award className="w-8 h-8 text-white" />
            </div>
          </div>
          <div className="absolute top-40 right-20 animate-float animation-delay-2000">
            <div className="w-20 h-20 bg-gradient-to-r from-green-400 to-blue-400 rounded-2xl flex items-center justify-center shadow-lg">
              <Target className="w-10 h-10 text-white" />
            </div>
          </div>
        </section>

        {/* Stats Section with Animation */}
        <section className="container mx-auto px-4 py-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { number: "10,000+", label: "Học sinh", icon: Users },
              { number: "1,000+", label: "Câu hỏi quiz", icon: Brain },
              { number: "500+", label: "Video bài giảng", icon: Video },
              { number: "98%", label: "Hài lòng", icon: Star },
            ].map((stat, index) => (
              <div
                key={index}
                className="text-center group hover:scale-105 transition-all duration-300 border border-blue-200 rounded-2xl p-6"
              >
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:rotate-12 transition-transform duration-300">
                  <stat.icon className="w-8 h-8 text-white" />
                </div>
                <div className="text-4xl md:text-5xl font-bold text-foreground mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text">
                  {stat.number}
                </div>
                <div className="text-muted-foreground font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section className="container mx-auto px-4 py-20">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Tính năng{" "}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Nổi bật
              </span>
            </h2>
            <p className="text-muted-foreground text-xl max-w-3xl mx-auto leading-relaxed">
              Trải nghiệm học tập toàn diện với giao diện và phương pháp giảng
              dạy hiện đại
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Brain,
                title: "Quiz & Flashcard Engine",
                description:
                  "Hệ thống quiz-flashcard đa dạng, phù hợp nhu cầu học tập, đồng thời cho phép học sinh và giáo viên tự do tùy chỉnh và sáng tạo nội dung theo nhu cầu học tập",
                gradient: "from-pink-500 to-rose-500",
              },
              {
                icon: BookOpen,
                title: "Group Study",
                description:
                  "Tham gia các nhóm học tập với các bạn học sinh khác hoặc nhóm lớp với giáo viên. Nhắn tin trao đổi bài học hiệu quả hơn",
                gradient: "from-blue-500 to-cyan-500",
              },
              {
                icon: Map,
                title: "Bản đồ tương tác",
                description:
                  "Khám phá các trận đánh lịch sử qua bản đồ tương tác, hiểu rõ hơn về các địa danh và chiến lược tác chiến",
                gradient: "from-green-500 to-emerald-500",
              },
              {
                icon: MessageCircle,
                title: "Chat AI History",
                description:
                  "Trò chuyện với các nhân vật lịch sử qua AI chatbot thông minh",
                gradient: "from-purple-500 to-violet-500",
              },
              {
                icon: Video,
                title: "Video Learning",
                description:
                  "Trải nghiệm các video tóm tắt bài học, địa danh và nhân vật lịch sử. Hiểu rõ hơn về bối cảnh và hình dung chân thực hơn",
                gradient: "from-orange-500 to-amber-500",
              },
              {
                icon: TrendingUp,
                title: "Analytics Dashboard",
                description:
                  "Theo dõi tiến độ học tập với biểu đồ và thống kê chi tiết",
                gradient: "from-indigo-500 to-blue-500",
              },
            ].map((feature, index) => (
              <Card
                key={index}
                className="group hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 border-0 bg-white/50 backdrop-blur-sm"
              >
                <CardHeader className="p-8">
                  <div
                    className={`w-16 h-16 bg-gradient-to-r ${feature.gradient} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300`}
                  >
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <CardTitle className="!text-2xl font-bold mb-4 group-hover:text-blue-600 transition-colors">
                    {feature.title}
                  </CardTitle>
                  <CardDescription className="text-muted-foreground leading-relaxed !text-lg italic">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="container mx-auto px-4 py-20 bg-gradient-to-b from-blue-50/50 to-transparent">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Học sinh nói gì về{" "}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                chúng tôi
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Nguyễn Minh Anh",
                role: "Học sinh lớp 9A",
                content:
                  "App này thực sự thay đổi cách tôi học lịch sử. Từ việc ghét bộ môn này, giờ tôi lại háo hức mỗi buổi học!",
                avatar:
                  "https://images.pexels.com/photos/5212317/pexels-photo-5212317.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop",
              },
              {
                name: "Trần Đức Nam",
                role: "Học sinh lớp 8B",
                content:
                  "Video bài học chi tiết, chân thực và hết sức tuyệt vời. Tôi cảm giác như được góp mặt trong những khoảnh khắc lịch sử.",
                avatar:
                  "https://images.pexels.com/photos/5212345/pexels-photo-5212345.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop",
              },
              {
                name: "Lê Thu Hà",
                role: "Giáo viên lịch sử",
                content:
                  "Công cụ tuyệt vời cho việc giảng dạy. Học sinh tích cực tham gia hơn và điểm số cải thiện rõ rệt.",
                avatar:
                  "https://images.pexels.com/photos/5212324/pexels-photo-5212324.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop",
              },
            ].map((testimonial, index) => (
              <Card
                key={index}
                className="p-8 hover:shadow-xl transition-all duration-300 bg-white/70 backdrop-blur-sm"
              >
                <div className="flex items-start gap-4 mb-4">
                  <Quote className="w-8 h-8 text-blue-500 flex-shrink-0" />
                  <p className="text-muted-foreground italic leading-relaxed text-base">
                    &#34;{testimonial.content}&#34;
                  </p>
                </div>
                <div className="flex items-center gap-4 mt-6">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <div className="font-semibold text-foreground text-lg">
                      {testimonial.name}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="container mx-auto px-4 py-20">
          <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 rounded-3xl p-12 md:p-20 text-center">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%23ffffff%22 fill-opacity=%220.1%22%3E%3Ccircle cx=%2230%22 cy=%2230%22 r=%224%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20"></div>

            <div className="relative z-10">
              <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">
                Sẵn sàng trở thành
                <br />
                <span className="text-yellow-300">Chuyên gia Lịch sử?</span>
              </h2>
              <p className="text-blue-100 text-xl mb-10 max-w-3xl mx-auto leading-relaxed">
                Tham gia cùng hàng nghìn học sinh đang khám phá lịch sử Việt Nam
                một cách thú vị và hiệu quả
              </p>

              <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                <Link href="/register">
                  <Button
                    variant="outline"
                    size="lg"
                    className="text-lg px-10 py-6 border-2 border-white text-white hover:bg-white/10 backdrop-blur-sm transition-all duration-300"
                  >
                    Đăng ký miễn phí
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button
                    variant="outline"
                    size="lg"
                    className="text-lg px-10 py-6 border-2 border-white text-white hover:bg-white/10 backdrop-blur-sm transition-all duration-300"
                  >
                    Tư vấn miễn phí
                  </Button>
                </Link>
              </div>

              <div className="flex justify-center gap-8 mt-12 text-white/80">
                {[
                  { icon: CheckCircle, text: "Miễn phí hoàn toàn" },
                  { icon: Clock, text: "24/7 hỗ trợ" },
                  { icon: Star, text: "Đánh giá 5 sao" },
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <item.icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-border/50 bg-gradient-to-b from-background to-blue-50/30">
          <div className="container mx-auto px-4 py-12">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
              <div className="col-span-1 md:col-span-2">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Lịch Sử Việt Nam
                  </span>
                </div>
                <p className="text-muted-foreground leading-relaxed max-w-md text-lg">
                  Nền tảng học lịch sử hàng đầu Việt Nam với công nghệ tiên
                  tiến, mang đến trải nghiệm học tập tuyệt vời cho học sinh
                  THCS.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-4 text-xl">
                  Liên kết
                </h3>
                <ul className="space-y-2 text-muted-foreground">
                  {["Tính năng", "Về chúng tôi", "Liên hệ", "Blog"].map(
                    (item) => (
                      <li key={item}>
                        <Link
                          href="#"
                          className="hover:text-foreground transition-colors text-lg"
                        >
                          {item}
                        </Link>
                      </li>
                    )
                  )}
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-foreground mb-4 text-xl">
                  Hỗ trợ
                </h3>
                <ul className="space-y-2 text-muted-foreground">
                  {["Trung tâm trợ giúp", "Điều khoản", "Bảo mật", "FAQ"].map(
                    (item) => (
                      <li key={item}>
                        <Link
                          href="#"
                          className="hover:text-foreground transition-colors"
                        >
                          {item}
                        </Link>
                      </li>
                    )
                  )}
                </ul>
              </div>
            </div>

            <div className="border-t border-border/50 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="text-lg text-muted-foreground">
                © 2024 Lịch Sử Việt Nam. Tất cả quyền được bảo lưu.
              </div>
              <div className="flex items-center gap-4">
                <span className="text-lg text-muted-foreground">
                  Được tạo tại Việt Nam
                </span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
