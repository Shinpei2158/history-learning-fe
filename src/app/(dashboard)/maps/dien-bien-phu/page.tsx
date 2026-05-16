"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Plane } from "lucide-react";
import Image from "next/image";

const IMAGE_WIDTH = "579px";
const IMAGE_HEIGHT = "796px";

interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description: string[];
}

interface EnemyBase {
  id: string;
  x: number;
  y: number;
  name?: string;
  timelineId: string;
}

interface Arrow {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  type:
    | "attack_1"
    | "attack_2"
    | "attack_3"
    | "enemy_attack"
    | "enemy_withdrew";
  curve: "left" | "right";
  timelineId: string;
}

interface EnemyHeadquarter {
  id: string;
  x: number;
  y: number;
  timelineId: string;
}

interface AirPlane {
  id: string;
  x: number;
  y: number;
  timelineId: string;
}

enum ArrowColor {
  attack_1 = "#b22222", // đỏ
  attack_2 = "#3b82f6", // xanh dương
  attack_3 = "#22c55e", // xanh lá
  enemy_attack = "#000000",
  enemy_withdrew = "#1a1a1a",
}

function getArrowColor(type: Arrow["type"]): string {
  return ArrowColor[type];
}

const timelineEvents: TimelineEvent[] = [
  {
    id: "start",
    date: "25/01/1954",
    title: "Chuẩn bị chiến dịch",
    description: [
      "Các đơn vị bộ đội ta ở vị trí tập kết sẵn sàng nổ súng theo phương châm tác chiến “đánh nhanh, giải quyết nhanh”. Nhận thấy địch đã tăng cường lực lượng phòng ngự vững chắc ở Điện Biên Phủ, Bộ Chỉ huy và Đảng ủy chiến dịch đã thay đổi phương châm tác chiến sang “đánh chắc, tiến chắc”.",
      "Đây là quyết định đúng đắn nhưng ta cũng gặp không ít khó khăn: Thời gian tác chiến dài hơn, thay đổi về cách đánh nên có những việc ta phải chuẩn bị lại từ đầu, nhất là việc tổ chức, bố trí hệ thống hoả lực của chiến dịch. Với địa hình hiểm trở, việc kéo pháo vào tập trung tại trận địa đã vô cùng khó khăn, nay lại phải kéo pháo phân tán ra các trận địa mới trên các điểm cao để tạo thành vòng cung bao vây tập đoàn cứ điểm Điện Biên Phủ, bắn trực tiếp vào các mục tiêu dưới lòng chảo càng khó khăn hơn.",
      "Tuy nhiên, với tinh thần quả cảm, không quản ngại gian khổ, hy sinh, quân và dân ta đã tìm mọi cách vượt qua thử thách, hoàn thành xuất sắc nhiệm vụ.",
    ],
  },
  {
    id: "phase1",
    date: "13/03 - 17/03/1954",
    title: "Giai đoạn đợt 1",
    description: [
      "Quân ta đã mưu trí, dũng cảm tiêu diệt gọn cứ điểm Him Lam và Độc Lập, bức hàng cứ điểm Bản Kéo, phá vỡ hệ thống phòng ngự trên hướng Bắc và Đông Bắc của tập đoàn cứ điểm Điện Biên Phủ; mở toang cánh cửa cho quân ta tiến xuống vùng lòng chảo và khu trung tâm.",
      "Hai tiểu đoàn tinh nhuệ nhất của địch bị tiêu diệt gọn, một tiểu đoàn khác và 3 đại đội ngụy Thái tan rã. Một số lượng lớn pháo 105 ly và pháo cối 120 ly của địch bị ta phá hủy hoàn toàn, hầu hết các máy bay chiến đấu trong vùng lòng chảo đều bị ta tiêu diệt.",
    ],
  },
  {
    id: "phase2",
    date: "30/03 - 30/04/1954",
    title: "Giai đoạn đợt 2",
    description: [
      "Quân ta đồng loạt tiến công các cứ điểm phía Đông phân khu trung tâm. Ta đã tiêu diệt khoảng 5.000 tên địch, trong số đó gồm 4 tiểu đoàn và 9 đại đội (chiếm khoảng ½ tổng số quân địch ở phân khu Bắc và phân khu trung tâm); khống chế được phần lớn điểm cao phía đông, phát triển trận địa tới sát sân bay, thắt chặt vòng vây, chia cắt, khống chế các khu vực còn lại trong tập đoàn cứ điểm Điện Biên Phủ, kiểm soát sân bay Mường Thanh, hạn chế tiếp viện của địch cho tập đoàn cứ điểm.",
    ],
  },
  {
    id: "phase3",
    date: "01/05 - 07/5/1954",
    title: "Giai đoạn đợt 3",
    description: [
      "Quân ta đánh chiếm các cứ điểm còn lại ở phía Đông, diệt một số cứ điểm phía Tây và mở đợt tổng công kích tiêu diệt toàn bộ tập đoàn cứ điểm Điện Biên Phủ. 17 giờ ngày 06/5/1954, pháo binh và hỏa tiễn của ta bắn dữ dội vào các cứ điểm địch, mở đường cho bộ binh tiến công. Tại khu đồi A1, sau khi cho nổ 1 tấn bộc phá tiêu diệt hầm ngầm địch, bộ đội ta chia làm nhiều mũi, theo các đường hào đánh lên đỉnh đồi.",
      "17 giờ 30 phút ngày 07/5/1954, Tướng Đờ Cát cùng toàn bộ Bộ Tham mưu của tập đoàn cứ điểm Điện Biên Phủ bị bắt sống. Ngay trong đêm đó quân ta tiếp tục tiến công phân khu Nam, đánh địch tháo chạy về Thượng Lào, đến 22 giờ toàn bộ quân địch đã bị bắt làm tù binh.",
    ],
  },
  {
    id: "end",
    date: "07/05/1954",
    title: "Kết thúc chiến dịch",
    description: [
      "Sau 56 ngày đêm “khoét núi, ngủ hầm, mưa dầm, cơm vắt”, chiến đấu dũng cảm, mưu trí, sáng tạo, quân và dân ta đã đập tan toàn bộ tập đoàn cứ điểm Điện Biên Phủ, tiêu diệt và bắt sống toàn bộ quân địch, bắn rơi 62 máy bay, thu 64 xe và toàn bộ vũ khí, kho tàng, quân trang, quân dụng của địch.",
      "Chiến dịch lịch sử Điện Biên Phủ toàn thắng, đây là bản anh hùng ca của cuộc chiến tranh nhân dân thần kỳ, “được ghi vào lịch sử dân tộc như một Bạch Đằng, một Chi Lăng hay một Đống Đa trong thế kỷ XX, và đi vào lịch sử thế giới như một chiến công chói lọi đột phá thành trì của hệ thống nô dịch thuộc địa của chủ nghĩa đế quốc”",
    ],
  },
];

const enemyBases: EnemyBase[] = [
  {
    id: "ban_keo_1",
    x: 95,
    y: 159,
    timelineId: "phase1",
  },
  {
    id: "ban_keo_2",
    x: 122,
    y: 159,
    timelineId: "phase1",
  },
  {
    id: "ban_keo_3",
    x: 122,
    y: 144,
    timelineId: "phase1",
  },
  {
    id: "doi_doc_lap_1",
    x: 229,
    y: 59.5,
    timelineId: "phase1",
  },
  {
    id: "doi_doc_lap_2",
    x: 233,
    y: 80,
    timelineId: "phase1",
  },
  {
    id: "doi_him_lam_1",
    x: 349,
    y: 182,
    timelineId: "phase1",
  },
  {
    id: "doi_him_lam_2",
    x: 370,
    y: 186,
    timelineId: "phase1",
  },
  {
    id: "doi_him_lam_3",
    x: 375,
    y: 173,
    timelineId: "phase1",
  },
  {
    id: "trung_tam_1",
    x: 120,
    y: 223,
    timelineId: "phase2",
  },
  {
    id: "trung_tam_2",
    x: 169,
    y: 252,
    timelineId: "phase2",
  },
  {
    id: "trung_tam_3",
    x: 187,
    y: 208,
    timelineId: "phase2",
  },
  {
    id: "trung_tam_4",
    x: 121,
    y: 325,
    timelineId: "phase3",
  },
  {
    id: "trung_tam_5",
    x: 185,
    y: 306,
    timelineId: "phase3",
  },
  {
    id: "trung_tam_6",
    x: 198,
    y: 330,
    timelineId: "phase3",
  },
  {
    id: "trung_tam_7",
    x: 234,
    y: 283,
    timelineId: "phase2",
  },
  {
    id: "trung_tam_8",
    x: 244,
    y: 387.5,
    timelineId: "phase3",
  },
  {
    id: "trung_tam_9",
    x: 273,
    y: 320,
    timelineId: "phase3",
  },
  {
    id: "trung_tam_10",
    x: 280,
    y: 280,
    timelineId: "phase2",
  },
  {
    id: "trung_tam_11",
    x: 318,
    y: 318,
    timelineId: "phase3",
  },
  {
    id: "trung_tam_name_1",
    x: 281.5,
    y: 248,
    name: "E1",
    timelineId: "phase2",
  },
  {
    id: "trung_tam_name_2",
    x: 307,
    y: 271,
    name: "D2",
    timelineId: "phase2",
  },
  {
    id: "trung_tam_name_3",
    x: 333,
    y: 269,
    name: "D1",
    timelineId: "phase2",
  },
  {
    id: "trung_tam_name_4",
    x: 326,
    y: 286,
    name: "D3",
    timelineId: "phase2",
  },
  {
    id: "trung_tam_name_5",
    x: 328,
    y: 327.5,
    name: "A1",
    timelineId: "phase2",
  },
  {
    id: "trung_tam_name_6",
    x: 356,
    y: 283,
    name: "C3",
    timelineId: "phase2",
  },
  {
    id: "ban_hong_cum_1",
    x: 228,
    y: 663,
    timelineId: "phase2",
  },
  {
    id: "ban_hong_cum_2",
    x: 213,
    y: 678,
    timelineId: "phase3",
  },
  {
    id: "ban_hong_cum_3",
    x: 228,
    y: 709,
    timelineId: "phase3",
  },
];

const arrows: Arrow[] = [
  {
    id: "arrow_1_attack_1",
    x1: 200,
    y1: 12,
    x2: 223.5,
    y2: 52,
    type: "attack_1",
    curve: "left",
    timelineId: "phase1",
  },
  {
    id: "arrow_2_attack_1",
    x1: 265,
    y1: 12,
    x2: 240,
    y2: 54,
    type: "attack_1",
    curve: "left",
    timelineId: "phase1",
  },
  {
    id: "arrow_3_attack_1",
    x1: 82,
    y1: 112,
    x2: 110,
    y2: 150,
    type: "attack_1",
    curve: "right",
    timelineId: "phase1",
  },
  {
    id: "arrow_4_attack_1",
    x1: 275,
    y1: 122,
    x2: 240,
    y2: 90,
    type: "attack_1",
    curve: "left",
    timelineId: "phase1",
  },
  {
    id: "arrow_5_attack_1",
    x1: 340,
    y1: 125,
    x2: 343,
    y2: 175,
    type: "attack_1",
    curve: "right",
    timelineId: "phase1",
  },
  {
    id: "arrow_6_attack_1",
    x1: 392,
    y1: 118,
    x2: 380,
    y2: 160,
    type: "attack_1",
    curve: "left",
    timelineId: "phase1",
  },
  {
    id: "arrow_7_attack_1",
    x1: 427,
    y1: 193,
    x2: 380,
    y2: 183,
    type: "attack_1",
    curve: "left",
    timelineId: "phase1",
  },

  {
    id: "arrow_1_attack_2",
    x1: 132,
    y1: 173,
    x2: 123,
    y2: 214,
    type: "attack_2",
    curve: "left",

    timelineId: "phase2",
  },
  {
    id: "arrow_2_attack_2",
    x1: 77,
    y1: 270,
    x2: 115,
    y2: 235,
    type: "attack_2",
    curve: "right",

    timelineId: "phase2",
  },
  {
    id: "arrow_3_attack_2",
    x1: 160,
    y1: 168,
    x2: 180,
    y2: 200,
    type: "attack_2",
    curve: "left",

    timelineId: "phase2",
  },
  {
    id: "arrow_4_attack_2",
    x1: 102,
    y1: 272,
    x2: 155,
    y2: 255,
    type: "attack_2",
    curve: "right",

    timelineId: "phase2",
  },
  {
    id: "arrow_5_attack_2",
    x1: 270,
    y1: 203,
    x2: 240,
    y2: 227,
    type: "attack_2",
    curve: "left",

    timelineId: "phase2",
  },
  {
    id: "arrow_6_attack_2",
    x1: 290,
    y1: 205,
    x2: 285,
    y2: 240,
    type: "attack_2",
    curve: "right",

    timelineId: "phase2",
  },
  {
    id: "arrow_7_attack_2",
    x1: 358,
    y1: 227,
    x2: 340,
    y2: 255,
    type: "attack_2",
    curve: "left",

    timelineId: "phase2",
  },
  {
    id: "arrow_8_attack_2",
    x1: 380,
    y1: 244,
    x2: 365,
    y2: 272,
    type: "attack_2",
    curve: "left",

    timelineId: "phase2",
  },
  {
    id: "arrow_9_attack_2",
    x1: 395,
    y1: 340,
    x2: 340,
    y2: 330,
    type: "attack_2",
    curve: "left",

    timelineId: "phase2",
  },
  {
    id: "arrow_10_attack_2",
    x1: 280,
    y1: 650,
    x2: 240,
    y2: 665,
    type: "attack_2",
    curve: "left",

    timelineId: "phase2",
  },

  {
    id: "arrow_1_attack_3",
    x1: 132,
    y1: 318,
    x2: 180,
    y2: 328,
    type: "attack_3",
    curve: "right",

    timelineId: "phase3",
  },
  {
    id: "arrow_2_attack_3",
    x1: 182,
    y1: 315,
    x2: 215,
    y2: 315,
    type: "attack_3",
    curve: "right",

    timelineId: "phase3",
  },
  {
    id: "arrow_3_attack_3",
    x1: 180,
    y1: 380,
    x2: 224,
    y2: 336,
    type: "attack_3",
    curve: "left",

    timelineId: "phase3",
  },
  {
    id: "arrow_4_attack_3",
    x1: 292,
    y1: 280,
    x2: 260,
    y2: 310,
    type: "attack_3",
    curve: "left",

    timelineId: "phase3",
  },
  {
    id: "arrow_5_attack_3",
    x1: 304,
    y1: 333,
    x2: 260,
    y2: 335,
    type: "attack_3",
    curve: "left",

    timelineId: "phase3",
  },
  {
    id: "arrow_6_attack_3",
    x1: 363,
    y1: 308,
    x2: 325,
    y2: 312,
    type: "attack_3",
    curve: "right",

    timelineId: "phase3",
  },
  {
    id: "arrow_7_attack_3",
    x1: 148,
    y1: 645,
    x2: 195,
    y2: 670,
    type: "attack_3",
    curve: "left",

    timelineId: "phase3",
  },
  {
    id: "arrow_8_attack_3",
    x1: 160,
    y1: 730,
    x2: 210,
    y2: 690,
    type: "attack_3",
    curve: "right",

    timelineId: "phase3",
  },
  {
    id: "arrow_9_attack_3",
    x1: 300,
    y1: 703,
    x2: 245,
    y2: 708,
    type: "attack_3",
    curve: "right",

    timelineId: "phase3",
  },

  {
    id: "arrow_1_enemy_attack",
    x1: 210,
    y1: 140,
    x2: 218,
    y2: 90,
    type: "enemy_attack",
    curve: "left",
    timelineId: "phase1",
  },
  {
    id: "arrow_2_enemy_attack",
    x1: 248,
    y1: 153,
    x2: 242,
    y2: 108,
    type: "enemy_attack",
    curve: "right",
    timelineId: "phase1",
  },
  {
    id: "arrow_3_enemy_attack",
    x1: 175,
    y1: 300,
    x2: 90,
    y2: 300,
    type: "enemy_attack",
    curve: "left",
    timelineId: "phase2",
  },
  {
    id: "arrow_4_enemy_attack",
    x1: 205,
    y1: 250,
    x2: 190,
    y2: 220,
    type: "enemy_attack",
    curve: "left",
    timelineId: "phase2",
  },
  {
    id: "arrow_5_enemy_attack",
    x1: 235,
    y1: 215,
    x2: 205,
    y2: 205,
    type: "enemy_attack",
    curve: "right",
    timelineId: "phase2",
  },
  {
    id: "arrow_6_enemy_attack",
    x1: 215,
    y1: 302,
    x2: 215,
    y2: 280,
    type: "enemy_attack",
    curve: "left",
    timelineId: "phase2",
  },
  {
    id: "arrow_7_enemy_attack",
    x1: 247,
    y1: 306,
    x2: 245,
    y2: 270,
    type: "enemy_attack",
    curve: "right",
    timelineId: "phase2",
  },
  {
    id: "arrow_8_enemy_attack",
    x1: 290,
    y1: 348,
    x2: 320,
    y2: 338,
    type: "enemy_attack",
    curve: "left",
    timelineId: "phase2",
  },

  {
    id: "arrow_1_enemy_withdrew",
    x1: 95,
    y1: 290,
    x2: 145,
    y2: 290,
    type: "enemy_withdrew",
    curve: "left",
    timelineId: "phase2",
  },
  {
    id: "arrow_2_enemy_withdrew",
    x1: 135,
    y1: 170,
    x2: 160,
    y2: 225,
    type: "enemy_withdrew",
    curve: "left",
    timelineId: "phase1",
  },
  {
    id: "arrow_3_enemy_withdrew",
    x1: 230,
    y1: 95,
    x2: 226,
    y2: 152,
    type: "enemy_withdrew",
    curve: "left",

    timelineId: "phase1",
  },
];

function drawArrow(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  curve: "left" | "right" = "right",
  isHighlighted = false,
  type?: string
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const curvature = 0.2; // điều chỉnh độ cong (0.1 = nhẹ, 0.5 = cong mạnh)

  // vector vuông góc (để biết trái/phải)
  const normalX = -dy;
  const normalY = dx;

  // đảo hướng nếu là "left"
  const dirMultiplier = curve === "left" ? -1 : 1;

  // điểm điều khiển (nằm giữa 2 điểm, lệch sang trái/phải)
  const cx = x1 + dx / 2 + normalX * curvature * dirMultiplier;
  const cy = y1 + dy / 2 + normalY * curvature * dirMultiplier;

  const pathData = `M ${x1},${y1} Q ${cx},${cy} ${x2},${y2}`;

  // Tính góc tại điểm cuối để vẽ đầu mũi tên
  const angle = Math.atan2(y2 - cy, x2 - cx);
  const headlen = isHighlighted ? 18 : 12; // đầu mũi tên
  const headAngle = Math.PI / 6;

  const ax1 = x2 - headlen * Math.cos(angle - headAngle);
  const ay1 = y2 - headlen * Math.sin(angle - headAngle);
  const ax2 = x2 - headlen * Math.cos(angle + headAngle);
  const ay2 = y2 - headlen * Math.sin(angle + headAngle);

  const strokeWidth = isHighlighted ? 5 : 2;
  const isEnemyWith = type === "enemy_withdrew";

  // strokeWidth = độ dày mũi tên
  return (
    <g key={`arrow-${x1}-${y1}`}>
      <path
        d={pathData}
        stroke={color}
        fill="none"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={
          isEnemyWith ? (isHighlighted ? "8 6" : "4 3") : undefined
        }
      />
      <polygon
        points={`${x2},${y2} ${ax1},${ay1} ${ax2},${ay2}`}
        fill={color}
      />
    </g>
  );
}

const enemyHeadquarters: EnemyHeadquarter[] = [
  {
    id: "enemy_headquarter_1",
    x: 240,
    y: 320,
    timelineId: "end",
  },
];

const airPlanes: AirPlane[] = [
  {
    id: "plane_1",
    x: 225,
    y: 240,
    timelineId: "phase2",
  },
  {
    id: "plane_2",
    x: 265,
    y: 615,
    timelineId: "phase2",
  },
];

export default function DienBienPhuMap() {
  const [expandedTimeline, setExpandedTimeline] = useState<string | null>(
    "start"
  );
  const [selectedTimelineId, setSelectedTimelineId] = useState<string | null>(
    null
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          BẢN ĐỒ LỊCH SỬ
        </h1>
        <p className="text-gray-600 italic">
          Lược đồ diễn biến chiến dịch Điện Biên Phủ 1954
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-8">
        <div className="relative flex items-center justify-center">
          <div
            className="relative"
            style={{ width: IMAGE_WIDTH, height: IMAGE_HEIGHT }}
          >
            <div className="relative w-full h-full rounded-lg overflow-hidden shadow-lg">
              <Image
                src="/maps/dien-bien-phu.webp"
                alt="Bản đồ Điện Biên Phủ"
                fill
                className="object-cover"
                priority
              />
            </div>

            <div className="absolute inset-0 pointer-events-none">
              {airPlanes.map((plane) => {
                const isHighlighted = selectedTimelineId === plane.timelineId;
                return (
                  <div
                    key={plane.id}
                    className={`absolute flex items-center justify-center rounded-md shadow-lg transition-all duration-300
          bg-gradient-to-br from-blue-400 to-blue-600 
          hover:shadow-xl hover:scale-110
          ${
            isHighlighted
              ? "scale-125 ring-1 ring-black shadow-2xl"
              : "scale-100"
          }`}
                    style={{
                      left: `${plane.x}px`,
                      top: `${plane.y}px`,
                      width: "26px",
                      height: "60px",
                      transform: "translate(-50%, -50%)",
                    }}
                  >
                    <Plane
                      className={`transition-transform duration-300 ${
                        isHighlighted ? "scale-125" : "scale-100"
                      } text-white w-4 h-4`}
                    />
                  </div>
                );
              })}
            </div>

            {/* Các điểm trên bản đồ */}
            <div className="absolute inset-0 pointer-events-none">
              {enemyBases.map((base) => {
                const isHighlighted = selectedTimelineId === base.timelineId;
                return (
                  <button
                    key={base.id}
                    onClick={() => {
                      setSelectedTimelineId(base.timelineId);
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 group pointer-events-auto transition-all duration-300 rounded-full 
          ${
            isHighlighted
              ? "w-6 h-6 scale-125 border-1 border-black"
              : "w-4 h-4 scale-100"
          } 
          bg-orange-500 hover:scale-110`}
                    style={{
                      left: `${base.x}px`,
                      top: `${base.y}px`,
                    }}
                    title={base.name}
                  />
                );
              })}
            </div>

            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 579 796"
            >
              {arrows.map((arrow) => {
                const color = getArrowColor(arrow.type);
                const isHighlighted = selectedTimelineId === arrow.timelineId;
                return drawArrow(
                  arrow.x1,
                  arrow.y1,
                  arrow.x2,
                  arrow.y2,
                  color,
                  arrow.curve,
                  isHighlighted,
                  arrow.type
                );
              })}
            </svg>

            <div className="absolute inset-0 pointer-events-none">
              {enemyHeadquarters.map((eh) => {
                const isHighlighted = selectedTimelineId === eh.timelineId;
                return (
                  <button
                    key={eh.id}
                    className={`absolute flex items-center justify-center rounded-full pointer-events-auto focus:outline-none transition-all duration-300
          ${isHighlighted ? "w-9 h-9 scale-125" : "w-8 h-8 scale-100"}
          ${
            isHighlighted
              ? "bg-blue-600 shadow-lg ring-4 ring-blue-300"
              : "bg-blue-500 hover:scale-110"
          }
        `}
                    style={{
                      left: `${eh.x}px`,
                      top: `${eh.y}px`,
                    }}
                  >
                    <div
                      className={`absolute inset-0 border-2 transition-all rounded-full
                    `}
                    />
                    <div
                      className={`absolute inset-0 border-2 rounded-full transition-all ${
                        isHighlighted ? "border-white" : "border-blue-200"
                      }`}
                    />
                    <span className="absolute left-full ml-2 top-1/2 -translate-y-1/2 text-xs font-bold whitespace-nowrap bg-white/95 px-2 py-1 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <aside className="bg-white/95 backdrop-blur-md shadow-2xl rounded-lg overflow-y-auto p-5 space-y-5 h-fit lg:h-[calc(100vh-10rem)]">
          <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Chiến dịch Điện Biên Phủ 1954
          </h2>
          <div>
            {/* Ghi chú ký hiệu */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4">
              <h3 className="text-sm font-bold text-gray-800 mb-2">
                Chú thích ký hiệu
              </h3>
              <ul className="text-xs text-gray-700 space-y-1">
                {/* Cứ điểm & sở chỉ huy */}
                <li className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-orange-500 inline-block" />
                  <span>Cứ điểm địch</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-blue-500 inline-block" />
                  <span>Sở chỉ huy địch</span>
                </li>

                {/* Máy bay */}
                <li className="flex items-center gap-2">
                  <div className="w-3 h-4 bg-gradient-to-br from-blue-400 to-blue-600 rounded-sm inline-block">
                    <Plane className="transition-transform duration-300 scale-100 text-white w-3 h-4" />
                  </div>
                  <span>Sân bay của địch</span>
                </li>

                {/* Mũi tiến công */}
                <li className="flex items-center gap-2">
                  <svg width="28" height="6" className="inline-block">
                    <line
                      x1="0"
                      y1="3"
                      x2="20"
                      y2="3"
                      stroke="#ef4444"
                      strokeWidth="2"
                    />
                    <polygon points="20,0 26,3 20,6" fill="#ef4444" />
                  </svg>
                  <span>Ta tiến công đợt 1</span>
                </li>
                <li className="flex items-center gap-2">
                  <svg width="28" height="6" className="inline-block">
                    <line
                      x1="0"
                      y1="3"
                      x2="20"
                      y2="3"
                      stroke="#3b82f6"
                      strokeWidth="2"
                    />
                    <polygon points="20,0 26,3 20,6" fill="#3b82f6" />
                  </svg>
                  <span>Ta tiến công đợt 2</span>
                </li>
                <li className="flex items-center gap-2">
                  <svg width="28" height="6" className="inline-block">
                    <line
                      x1="0"
                      y1="3"
                      x2="20"
                      y2="3"
                      stroke="#22c55e"
                      strokeWidth="2"
                    />
                    <polygon points="20,0 26,3 20,6" fill="#22c55e" />
                  </svg>
                  <span>Ta tiến công đợt 3</span>
                </li>

                <li className="flex items-center gap-2">
                  <svg width="28" height="6" className="inline-block">
                    <line
                      x1="0"
                      y1="3"
                      x2="20"
                      y2="3"
                      stroke="#000000"
                      strokeWidth="2"
                    />
                    <polygon points="20,0 26,3 20,6" fill="#000000" />
                  </svg>
                  <span>Quân địch phản công</span>
                </li>
                <li className="flex items-center gap-2">
                  <svg width="28" height="6" className="inline-block">
                    <line
                      x1="0"
                      y1="3"
                      x2="20"
                      y2="3"
                      stroke="#1a1a1a"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />
                    <polygon points="20,0 26,3 20,6" fill="#1a1a1a" />
                  </svg>
                  <span>Quân địch rút lui</span>
                </li>

                {/* Các vùng */}
                <li className="flex items-center gap-2">
                  <svg width="28" height="6" className="inline-block">
                    <line
                      x1="0"
                      y1="3"
                      x2="28"
                      y2="3"
                      stroke="#dc2626"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />
                  </svg>
                  <span>Vùng vây của quân ta sau tiến công đợt 1</span>
                </li>
                <li className="flex items-center gap-2">
                  <svg width="28" height="6" className="inline-block">
                    <line
                      x1="0"
                      y1="3"
                      x2="28"
                      y2="3"
                      stroke="#3b82f6"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                    />
                  </svg>
                  <span>Vùng vây của quân ta sau tiến công đợt 2</span>
                </li>
                <li className="flex items-center gap-2">
                  <svg width="28" height="6" className="inline-block">
                    <line
                      x1="0"
                      y1="3"
                      x2="28"
                      y2="3"
                      stroke="#92400e"
                      strokeWidth="2"
                    />
                  </svg>
                  <span>Đường giao thông chính</span>
                </li>
              </ul>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <h3 className="text-sm font-bold text-gray-800 mb-3">Timeline</h3>

              {timelineEvents.map((event) => (
                <div key={event.id}>
                  <button
                    onClick={() => {
                      setExpandedTimeline(
                        expandedTimeline === event.id ? null : event.id
                      );
                      setSelectedTimelineId(event.id);
                    }}
                    className={`w-full text-left p-2.5 rounded-lg transition-all border-l-4 ${
                      expandedTimeline === event.id
                        ? "bg-blue-100 border-blue-600 shadow-md"
                        : "hover:bg-blue-50 border-blue-400"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-gray-800 text-xs">
                          {event.date}
                        </p>
                        <p className="text-xs text-gray-600 line-clamp-1">
                          {event.title}
                        </p>
                      </div>
                      {expandedTimeline === event.id ? (
                        <ChevronUp className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                      )}
                    </div>
                  </button>
                  {expandedTimeline === event.id && (
                    <div className="mt-2 ml-4 border-l-2 border-blue-200 pl-3 text-xs text-gray-700 space-y-1">
                      {event.description.map((line, idx) => (
                        <p key={idx} className="leading-relaxed">
                          {idx + 1}. {line}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
