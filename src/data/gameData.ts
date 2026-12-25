import type { McqQuestion, PlayerStats, SortItem, TrueFalseQuestion } from '../types/game';

export const ROUND_DURATION_SECONDS = 60;
export const POINTS_CORRECT = 10;
export const POINTS_WRONG = 2;

export const ASSETS = {
  heroTrack: '/src/assets/images/hero_race_track_3d_1797941665953.jpg',
  carBlue: '/src/assets/images/car_blue_team_1797941664917.jpg',
  carOrange: '/src/assets/images/car_orange_team_1797941665318.jpg',
  round2Track: '/src/assets/images/round2_tech_track_1797941665333.jpg',
  round3Kid: '/src/assets/images/round3_kid_computer_1797941665825.jpg',
  victoryFinish: '/src/assets/images/victory_finish_line_1797941665610.jpg',
} as const;

export const ROUND1_ITEMS: SortItem[] = [
  // PHẦN CỨNG (8)
  {
    id: 'hw_keyboard',
    name: 'Bàn phím',
    category: 'hardware',
    explanationWrong: 'Bàn phím là thiết bị vật lý em nhìn thấy và chạm vào được nên thuộc PHẦN CỨNG.',
  },
  {
    id: 'hw_mouse',
    name: 'Chuột',
    category: 'hardware',
    explanationWrong: 'Chuột máy tính là thiết bị vật lý cầm nắm được nên thuộc PHẦN CỨNG.',
  },
  {
    id: 'hw_monitor',
    name: 'Màn hình',
    category: 'hardware',
    explanationWrong: 'Màn hình là bộ phận vật lý hiển thị hình ảnh nên thuộc PHẦN CỨNG.',
  },
  {
    id: 'hw_case',
    name: 'Thân máy',
    category: 'hardware',
    explanationWrong: 'Thân máy chứa các linh kiện vật lý của máy tính nên thuộc PHẦN CỨNG.',
  },
  {
    id: 'hw_drive',
    name: 'Ổ đĩa',
    category: 'hardware',
    explanationWrong: 'Ổ đĩa là thiết bị lưu trữ vật lý bên trong máy tính nên thuộc PHẦN CỨNG.',
  },
  {
    id: 'hw_printer',
    name: 'Máy in',
    category: 'hardware',
    explanationWrong: 'Máy in là thiết bị vật lý kết nối với máy tính nên thuộc PHẦN CỨNG.',
  },
  {
    id: 'hw_speaker',
    name: 'Loa',
    category: 'hardware',
    explanationWrong: 'Loa là thiết bị vật lý phát ra âm thanh nên thuộc PHẦN CỨNG.',
  },
  {
    id: 'hw_lens',
    name: 'Ống kính điện thoại',
    category: 'hardware',
    explanationWrong: 'Ống kính điện thoại là bộ phận vật lý chạm vào được nên thuộc PHẦN CỨNG.',
  },
  // PHẦN MỀM (7)
  {
    id: 'sw_game',
    name: 'Trò chơi',
    category: 'software',
    explanationWrong: 'Trò chơi là chương trình chạy trên máy tính nên thuộc PHẦN MỀM.',
  },
  {
    id: 'sw_slides',
    name: 'Phần mềm trình chiếu',
    category: 'software',
    explanationWrong: 'Phần mềm trình chiếu là chương trình tạo bài trình bày nên thuộc PHẦN MỀM.',
  },
  {
    id: 'sw_typing',
    name: 'Phần mềm luyện gõ bàn phím',
    category: 'software',
    explanationWrong: 'Đây là chương trình giúp em luyện gõ phím trên màn hình nên thuộc PHẦN MỀM.',
  },
  {
    id: 'sw_video',
    name: 'Ứng dụng xem video',
    category: 'software',
    explanationWrong: 'Ứng dụng xem video là chương trình phát phim, clip nên thuộc PHẦN MỀM.',
  },
  {
    id: 'sw_camera_app',
    name: 'Ứng dụng chụp ảnh',
    category: 'software',
    explanationWrong: 'Ứng dụng chụp ảnh điều khiển ống kính để chụp hình nên thuộc PHẦN MỀM.',
  },
  {
    id: 'sw_dictionary',
    name: 'Từ điển',
    category: 'software',
    explanationWrong: 'Ứng dụng từ điển là chương trình tra cứu từ trên máy nên thuộc PHẦN MỀM.',
  },
  {
    id: 'sw_clock_app',
    name: 'Đồng hồ trên điện thoại',
    category: 'software',
    explanationWrong: 'Đồng hồ trên điện thoại là ứng dụng hiển thị giờ nên thuộc PHẦN MỀM.',
  },
];

export const ROUND2_QUESTIONS: McqQuestion[] = [
  {
    id: 'r2_q1',
    question: 'Phần mềm máy tính thường được lưu trữ ở đâu?',
    options: [
      { id: 'A', text: 'Trong phần cứng máy tính.' },
      { id: 'B', text: 'Trên bàn học.' },
      { id: 'C', text: 'Trong chiếc cặp sách.' },
    ],
    correctOptionId: 'A',
    explanation: 'Phần mềm được lưu trữ trong các thiết bị phần cứng như ổ đĩa hoặc bộ nhớ.',
  },
  {
    id: 'r2_q2',
    question: 'Phần mềm có vai trò gì đối với phần cứng?',
    options: [
      { id: 'A', text: 'Làm đẹp cho máy tính.' },
      { id: 'B', text: 'Điều khiển và hướng dẫn phần cứng hoạt động.' },
      { id: 'C', text: 'Thay thế hoàn toàn phần cứng.' },
    ],
    correctOptionId: 'B',
    explanation: 'Phần mềm đưa ra các chỉ dẫn để phần cứng thực hiện công việc.',
  },
  {
    id: 'r2_q3',
    question: 'Máy tính cần những thành phần nào để hoạt động?',
    options: [
      { id: 'A', text: 'Chỉ cần phần cứng.' },
      { id: 'B', text: 'Chỉ cần phần mềm.' },
      { id: 'C', text: 'Cần cả phần cứng và phần mềm.' },
    ],
    correctOptionId: 'C',
    explanation: 'Phần cứng và phần mềm phối hợp với nhau để máy tính hoạt động.',
  },
  {
    id: 'r2_q4',
    question: 'Nếu máy tính có phần cứng nhưng không có phần mềm phù hợp thì điều gì xảy ra?',
    options: [
      { id: 'A', text: 'Máy tính không thể thực hiện đầy đủ các công việc mong muốn.' },
      { id: 'B', text: 'Máy tính tự động thông minh hơn.' },
      { id: 'C', text: 'Máy tính không cần người sử dụng.' },
    ],
    correctOptionId: 'A',
    explanation: 'Phần cứng cần phần mềm điều khiển để thực hiện các công việc.',
  },
  {
    id: 'r2_q5',
    question: 'Nhận định nào sau đây đúng?',
    options: [
      { id: 'A', text: 'Phần cứng và phần mềm hoạt động độc lập hoàn toàn.' },
      { id: 'B', text: 'Phần cứng và phần mềm có mối quan hệ mật thiết với nhau.' },
      { id: 'C', text: 'Phần mềm có thể thay thế mọi thiết bị phần cứng.' },
    ],
    correctOptionId: 'B',
    explanation: 'Hai thành phần phối hợp chặt chẽ để tạo nên hoạt động của máy tính.',
  },
];

export const ROUND3_QUESTIONS: TrueFalseQuestion[] = [
  {
    id: 'r3_q1',
    statement: 'Đặt cốc nước cạnh bàn phím máy tính.',
    correctAnswer: false,
    explanation: 'Nước có thể đổ vào bàn phím, gây hỏng thiết bị.',
    sceneKey: 'water_keyboard',
  },
  {
    id: 'r3_q2',
    statement: 'Giữ nút nguồn trên máy tính để tắt máy trong khi máy vẫn hoạt động bình thường.',
    correctAnswer: false,
    explanation: 'Không nên tắt máy bằng cách giữ nút nguồn khi máy vẫn hoạt động bình thường.',
    sceneKey: 'hold_power',
  },
  {
    id: 'r3_q3',
    statement: 'Tắt máy bằng cách chọn Start → Power → Shut down.',
    correctAnswer: true,
    explanation: 'Đây là cách tắt máy tính đúng quy trình.',
    sceneKey: 'shutdown_menu',
  },
  {
    id: 'r3_q4',
    statement: 'Dùng khăn ướt lau trực tiếp màn hình máy tính khi máy đang hoạt động.',
    correctAnswer: false,
    explanation: 'Không lau màn hình bằng khăn ướt hoặc để chất lỏng tiếp xúc trực tiếp với thiết bị.',
    sceneKey: 'wet_cloth',
  },
  {
    id: 'r3_q5',
    statement: 'Tự ý cài đặt phần mềm lạ trên máy tính.',
    correctAnswer: false,
    explanation: 'Cần hỏi ý kiến người lớn hoặc giáo viên trước khi cài phần mềm.',
    sceneKey: 'install_unknown',
  },
  {
    id: 'r3_q6',
    statement: 'Đặt máy tính ở nơi khô ráo, thoáng mát.',
    correctAnswer: true,
    explanation: 'Giúp bảo vệ thiết bị và hạn chế hư hỏng.',
    sceneKey: 'dry_place',
  },
];

export const RANK_INFO = (score: number) => {
  if (score >= 90) {
    return {
      label: 'SIÊU TAY ĐUA',
      color: 'text-amber-700',
      bg: 'bg-amber-100',
      border: 'border-amber-300',
      message: 'Thành tích tuyệt vời! Em đã nắm vững kiến thức bài học!',
    };
  }
  if (score >= 70) {
    return {
      label: 'TAY ĐUA XUẤT SẮC',
      color: 'text-sky-700',
      bg: 'bg-sky-100',
      border: 'border-sky-300',
      message: 'Rất giỏi! Em chỉ còn chút xíu nữa là đạt danh hiệu cao nhất!',
    };
  }
  if (score >= 50) {
    return {
      label: 'TAY ĐUA TRIỂN VỌNG',
      color: 'text-emerald-700',
      bg: 'bg-emerald-100',
      border: 'border-emerald-300',
      message: 'Làm tốt lắm! Ôn thêm một chút nữa sẽ tăng tốc thật nhanh!',
    };
  }
  return {
    label: 'CỐ GẮNG HƠN Ở LẦN ĐUA SAU',
    color: 'text-orange-700',
    bg: 'bg-orange-100',
    border: 'border-orange-300',
    message: 'Đừng nản nhé! Thử đua lại để ghi nhớ kiến thức thật chắc nào!',
  };
};

export function createEmptyPlayer(name = ''): PlayerStats {
  return {
    name,
    roundScores: { round1: 0, round2: 0, round3: 0 },
    totalScore: 0,
    correctCount: 0,
    wrongCount: 0,
    timeUsed: { round1: 0, round2: 0, round3: 0 },
  };
}

export function shuffleArray<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function formatSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  if (mins === 0) return `${secs} giây`;
  return `${mins} phút ${secs.toString().padStart(2, '0')} giây`;
}
