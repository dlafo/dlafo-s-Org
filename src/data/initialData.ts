import type {
  AbsenceExcuseRequest,
  AssignmentItem,
  AttendanceRecord,
  ChatMessage,
  ChatRoom,
  FriendItem,
  NoticeItem,
  RosterStudent,
  SettlementCardData,
  TimetableCourse,
  UserProfile,
} from '../types/univ';

export const UNIVERSITIES = [
  '인하공전',
  '인하대학교',
  '서울과학기술대학교',
  '한양대학교',
  '가천대학교',
];

export const DEPARTMENTS = [
  '디지털마케팅공학과',
  '컴퓨터정보공학과',
  '산업디자인학과',
  '항공운항과',
  '기계공학과',
  '경영비서학과',
];

export function parseAdmissionYear(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.startsWith('26')) return '26학번';
  if (digits.startsWith('25')) return '25학번';
  if (digits.startsWith('24')) return '24학번';
  if (digits.startsWith('23')) return '23학번';
  if (digits.startsWith('2026')) return '26학번';
  if (digits.startsWith('2025')) return '25학번';
  if (digits.startsWith('2024')) return '24학번';
  if (digits.startsWith('2023')) return '23학번';
  if (digits.length >= 2) {
    const two = digits.slice(0, 2);
    if (['20', '21', '22', '23', '24', '25', '26', '27'].includes(two)) {
      return `${two}학번`;
    }
  }
  return '26학번';
}

export function extractStudentId(input: string): string {
  const localPart = input.split('@')[0] || '';
  const digits = localPart.replace(/\D/g, '');
  if (digits.length >= 6) return digits;
  return '202627040';
}

export function createDocumentPreviewSvg(title: string, student: string, date: string, detail: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="540" viewBox="0 0 420 540">
    <rect width="420" height="540" fill="#F8FAFC"/>
    <rect x="24" y="24" width="372" height="492" rx="16" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
    <rect x="48" y="54" width="104" height="26" rx="6" fill="#EFF4FF"/>
    <text x="100" y="72" font-family="sans-serif" font-size="12" font-weight="700" fill="#2563EB" text-anchor="middle">공식 증빙 서류</text>
    <text x="48" y="118" font-family="sans-serif" font-size="22" font-weight="700" fill="#0F172A">${title}</text>
    <line x1="48" y1="142" x2="372" y2="142" stroke="#E2E8F0" stroke-width="1.5"/>
    <text x="48" y="182" font-family="sans-serif" font-size="13" fill="#64748B">성명 / 학번</text>
    <text x="48" y="206" font-family="sans-serif" font-size="16" font-weight="600" fill="#1E293B">${student}</text>
    <text x="48" y="250" font-family="sans-serif" font-size="13" fill="#64748B">발급 일자</text>
    <text x="48" y="274" font-family="sans-serif" font-size="16" font-weight="600" fill="#1E293B">${date}</text>
    <text x="48" y="318" font-family="sans-serif" font-size="13" fill="#64748B">상세 확인 내용</text>
    <rect x="48" y="332" width="324" height="88" rx="10" fill="#F8FAFC" stroke="#E2E8F0"/>
    <text x="64" y="365" font-family="sans-serif" font-size="14" fill="#334155">${detail}</text>
    <text x="64" y="392" font-family="sans-serif" font-size="12" fill="#64748B">위 사실이 틀림없음을 증명합니다.</text>
    <circle cx="326" cy="462" r="28" fill="none" stroke="#EF4444" stroke-width="2.5" stroke-dasharray="4 2"/>
    <text x="326" y="467" font-family="sans-serif" font-size="12" font-weight="700" fill="#EF4444" text-anchor="middle">확인인</text>
    <text x="48" y="468" font-family="sans-serif" font-size="13" font-weight="600" fill="#475569">인하공전 학생지원팀 · 의료기관</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const INITIAL_STUDENT_PROFILE: UserProfile = {
  role: 'student',
  name: '이미래',
  university: '인하공전',
  email: '20260412@itc.ac.kr',
  studentId: '202627040',
  admissionYear: '26학번',
  department: '디지털마케팅공학과',
  bankName: '카카오뱅크',
  accountNumber: '3333-09-8421590',
  pushEnabled: true,
  themeColor: '#2563EB',
};

export const INITIAL_PROFESSOR_PROFILE: UserProfile = {
  role: 'professor',
  name: '윤OO 교수님',
  university: '인하공전',
  email: 'yoon@itc.ac.kr',
  studentId: 'P-201908',
  admissionYear: '전임교수',
  department: '디지털마케팅공학과',
  bankName: '신한은행',
  accountNumber: '110-421-908312',
  pushEnabled: true,
  themeColor: '#2563EB',
};

export const INITIAL_NOTICES: NoticeItem[] = [
  {
    id: 'notice-1',
    type: '휴강',
    courseName: '디지털콘텐츠라이팅',
    professorName: '윤OO 교수님',
    dateLabel: '12.01 (화)',
    timeLabel: '오늘 16:20',
    dayOfWeek: '화',
    message: '오늘 16:20 디지털콘텐츠라이팅 휴강 안내 - 윤OO 교수님',
    createdAt: '방금 전',
    autoReflected: true,
  },
];

export const INITIAL_TIMETABLE: TimetableCourse[] = [
  {
    id: 'tt-1',
    name: '소셜플랫폼 마케팅',
    professor: '이OO 교수님',
    room: '7호관 405',
    day: '화',
    startHour: 10.5,
    endHour: 13.0,
    colorKey: 'purple',
  },
  {
    id: 'tt-2',
    name: '디지털콘텐츠라이팅',
    professor: '윤OO 교수님',
    room: '7호관 302',
    day: '화',
    startHour: 13.5,
    endHour: 16.0,
    colorKey: 'red',
    statusBadge: '휴강',
  },
  {
    id: 'tt-3',
    name: 'AI영상콘텐츠기획',
    professor: '박OO 교수님',
    room: '7호관 302',
    day: '수',
    startHour: 9.0,
    endHour: 12.0,
    colorKey: 'blue',
  },
  {
    id: 'tt-4',
    name: '퍼포먼스마케팅',
    professor: '최OO 교수님',
    room: '실습실 B',
    day: '수',
    startHour: 14.5,
    endHour: 17.5,
    colorKey: 'amber',
  },
  {
    id: 'tt-5',
    name: '인포그래픽스',
    professor: '김OO 교수님',
    room: '4호관 201',
    day: '목',
    startHour: 10.5,
    endHour: 13.0,
    colorKey: 'mint',
  },
  {
    id: 'tt-6',
    name: '커머스기획',
    professor: '이OO 교수님',
    room: '미디어실',
    day: '목',
    startHour: 14.0,
    endHour: 16.5,
    colorKey: 'purple',
  },
  {
    id: 'tt-7',
    name: '마케팅콘텐츠제작',
    professor: '권OO 교수님',
    room: '디자인실 1',
    day: '금',
    startHour: 9.0,
    endHour: 12.5,
    colorKey: 'pink',
  },
  {
    id: 'tt-8',
    name: '엑셀활용',
    professor: '정OO 교수님',
    room: '7호관 201',
    day: '금',
    startHour: 13.5,
    endHour: 16.0,
    colorKey: 'yellow',
  },
];

export const INITIAL_FRIENDS: FriendItem[] = [
  {
    id: 'f-eunchae',
    name: '허은채',
    admissionYear: '26학번',
    department: '디지털마케팅공학과',
    isFreeNow: true,
    statusLabel: '~15:00 공강',
    statusMessage: '7호관 앞 카페에서 아아 마시는 중!',
    avatarColor: '#DBEAFE',
  },
  {
    id: 'f-yubin',
    name: '김유빈',
    admissionYear: '26학번',
    department: '디지털마케팅공학과',
    isFreeNow: true,
    statusLabel: '~16:00 공강',
    statusMessage: '오늘 휴강 떴다!! 학식 같이 먹을 사람?',
    avatarColor: '#FCE7F3',
  },
  {
    id: 'f-seohyun',
    name: '윤서현',
    admissionYear: '26학번',
    department: '디지털마케팅공학과',
    isFreeNow: true,
    statusLabel: '~15:30 공강',
    statusMessage: 'UI/UX 레퍼런스 찾고 있어요',
    avatarColor: '#DCFCE7',
  },
  {
    id: 'f-jihoon',
    name: '박지훈',
    admissionYear: '25학번',
    department: '디지털마케팅공학과',
    isFreeNow: false,
    statusLabel: '수업 중',
    statusMessage: '전공 필기 공유 가능해요',
    avatarColor: '#EDE9FE',
  },
  {
    id: 'f-sua',
    name: '최수아',
    admissionYear: '26학번',
    department: '디지털마케팅공학과',
    isFreeNow: false,
    statusLabel: '도서관 열람실',
    statusMessage: '12:30 점심 공강 같이 먹자!',
    avatarColor: '#FEF3C7',
  },
  {
    id: 'f-woosung',
    name: '정우성',
    admissionYear: '25학번',
    department: '디지털마케팅공학과',
    isFreeNow: false,
    statusLabel: '방금 활동',
    statusMessage: '캡스톤 3조 PPT 정리 완료',
    avatarColor: '#E0F2FE',
  },
];

export function buildOfficialChatRoom(admissionYear: string, department: string): ChatRoom {
  return {
    id: `official-${admissionYear}-${department}`,
    title: `${admissionYear} ${department} 공식 단톡방`,
    category: 'official',
    memberCount: 64,
    unreadCount: 2,
    lastMessage: '조교 공지: 내일 전공수업 강의실이 7호관 302호로 변경되었습니다!',
    lastTime: '방금',
    isPinnedOfficial: true,
    officialKey: `${admissionYear}-${department}`,
    participants: ['이미래 (나)', '학과 조교', '허은채', '김유빈', '윤서현'],
    avatarText: department.slice(0, 2),
    avatarBg: '#2563EB',
  };
}

export const INITIAL_CHAT_ROOMS: ChatRoom[] = [
  buildOfficialChatRoom('26학번', '디지털마케팅공학과'),
  {
    id: 'room-party',
    title: '종강 기념 술자리 모임',
    category: 'group',
    memberCount: 4,
    unreadCount: 1,
    lastMessage: '허은채: 2차까지 총 128,000원 나왔어! 1/N 하자',
    lastTime: '방금',
    participants: ['이미래 (나)', '허은채', '김유빈', '윤서현'],
    avatarText: '종강',
    avatarBg: '#4F46E5',
  },
  {
    id: 'room-yubin',
    title: '김유빈',
    category: 'direct',
    memberCount: 2,
    unreadCount: 3,
    lastMessage: '오늘 디지털콘텐츠라이팅 휴강이래! 학식 먹을래?',
    lastTime: '오후 2:14',
    targetFriendId: 'f-yubin',
    participants: ['이미래 (나)', '김유빈'],
    avatarText: '유빈',
    avatarBg: '#EC4899',
  },
  {
    id: 'room-capstone',
    title: '캡스톤 디자인 3조',
    category: 'group',
    memberCount: 5,
    unreadCount: 0,
    lastMessage: '최종 발표 PPT 초안 드라이브에 올려두었습니다!',
    lastTime: '오후 1:40',
    participants: ['이미래 (나)', '정우성', '박지훈', '최수아', '윤서현'],
    avatarText: '3조',
    avatarBg: '#0EA5E9',
  },
  {
    id: 'room-eunchae',
    title: '허은채',
    category: 'direct',
    memberCount: 2,
    unreadCount: 0,
    lastMessage: '내일 3교시 끝나고 도서관 앞에서 보자',
    lastTime: '오전 11:22',
    targetFriendId: 'f-eunchae',
    participants: ['이미래 (나)', '허은채'],
    avatarText: '은채',
    avatarBg: '#3B82F6',
  },
  {
    id: 'room-seohyun',
    title: '윤서현',
    category: 'direct',
    memberCount: 2,
    unreadCount: 1,
    lastMessage: 'UI/UX 과제 참고 자료 링크 보냈어~',
    lastTime: '오전 10:05',
    targetFriendId: 'f-seohyun',
    participants: ['이미래 (나)', '윤서현'],
    avatarText: '서현',
    avatarBg: '#10B981',
  },
  {
    id: 'room-dcl-team',
    title: '디지털콘텐츠라이팅 팀플방',
    category: 'group',
    memberCount: 4,
    unreadCount: 4,
    lastMessage: '기말 실습 과제 영상 컷편집 1차본 공유합니다',
    lastTime: '어제',
    participants: ['이미래 (나)', '허은채', '김유빈', '최수아'],
    avatarText: '팀플',
    avatarBg: '#8B5CF6',
  },
  {
    id: 'room-club',
    title: '인하공전 밴드·영상 동아리',
    category: 'group',
    memberCount: 12,
    unreadCount: 0,
    lastMessage: '이번 주 금요일 정기 세션 장소 확정됐어요!',
    lastTime: '어제',
    participants: ['이미래 (나)', '박지훈', '정우성', '최수아'],
    avatarText: '동아',
    avatarBg: '#F59E0B',
  },
  {
    id: 'room-jihoon',
    title: '박지훈',
    category: 'direct',
    memberCount: 2,
    unreadCount: 0,
    lastMessage: '어제 빌려준 전공서적 필기노트 사진 고마워!',
    lastTime: '어제',
    targetFriendId: 'f-jihoon',
    participants: ['이미래 (나)', '박지훈'],
    avatarText: '지훈',
    avatarBg: '#6366F1',
  },
  {
    id: 'room-sua',
    title: '최수아',
    category: 'direct',
    memberCount: 2,
    unreadCount: 0,
    lastMessage: '오늘 점심 공강 시간 12:30에 7호관 앞 어때?',
    lastTime: '11/30',
    targetFriendId: 'f-sua',
    participants: ['이미래 (나)', '최수아'],
    avatarText: '수아',
    avatarBg: '#F43F5E',
  },
];

export const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  'official-26학번-디지털마케팅공학과': [
    {
      id: 'm-off-1',
      roomId: 'official-26학번-디지털마케팅공학과',
      senderName: '학과 조교',
      isMe: false,
      text: '안녕하세요! 26학번 디지털마케팅공학과 공식 단톡방입니다. 전공 공지 및 학사 안내가 이곳에 자동 업로드됩니다.',
      timestamp: '오전 09:00',
    },
    {
      id: 'm-off-2',
      roomId: 'official-26학번-디지털마케팅공학과',
      senderName: '학과 조교',
      isMe: false,
      text: '조교 공지: 내일 전공수업 강의실이 7호관 302호로 변경되었습니다!',
      timestamp: '방금',
    },
  ],
  'room-party': [
    {
      id: 'm-party-1',
      roomId: 'room-party',
      senderName: '김유빈',
      isMe: false,
      text: '오늘 종강 파티 진짜 재밌었다 ㅋㅋㅋ',
      timestamp: '오후 8:42',
    },
    {
      id: 'm-party-2',
      roomId: 'room-party',
      senderName: '허은채',
      isMe: false,
      text: '2차까지 내가 결제했어! 정산 올릴게',
      timestamp: '오후 8:43',
    },
  ],
  'room-yubin': [
    {
      id: 'm-yb-1',
      roomId: 'room-yubin',
      senderName: '김유빈',
      isMe: false,
      text: '미래야! 지금 공강이지??',
      timestamp: '오후 2:13',
    },
    {
      id: 'm-yb-2',
      roomId: 'room-yubin',
      senderName: '김유빈',
      isMe: false,
      text: '오늘 디지털콘텐츠라이팅 휴강이래! 학식 먹을래?',
      timestamp: '오후 2:14',
    },
  ],
  'room-capstone': [
    {
      id: 'm-cap-1',
      roomId: 'room-capstone',
      senderName: '정우성',
      isMe: false,
      text: '최종 발표 PPT 초안 드라이브에 올려두었습니다!',
      timestamp: '오후 1:40',
    },
  ],
  'room-eunchae': [
    {
      id: 'm-ec-1',
      roomId: 'room-eunchae',
      senderName: '허은채',
      isMe: false,
      text: '내일 3교시 끝나고 도서관 앞에서 보자',
      timestamp: '오전 11:22',
    },
  ],
  'room-seohyun': [
    {
      id: 'm-sh-1',
      roomId: 'room-seohyun',
      senderName: '윤서현',
      isMe: false,
      text: 'UI/UX 과제 참고 자료 링크 보냈어~',
      timestamp: '오전 10:05',
    },
  ],
  'room-dcl-team': [
    {
      id: 'm-dcl-1',
      roomId: 'room-dcl-team',
      senderName: '최수아',
      isMe: false,
      text: '기말 실습 과제 영상 컷편집 1차본 공유합니다',
      timestamp: '어제',
    },
  ],
  'room-club': [
    {
      id: 'm-club-1',
      roomId: 'room-club',
      senderName: '박지훈',
      isMe: false,
      text: '이번 주 금요일 정기 세션 장소 확정됐어요!',
      timestamp: '어제',
    },
  ],
  'room-jihoon': [
    {
      id: 'm-jh-1',
      roomId: 'room-jihoon',
      senderName: '박지훈',
      isMe: false,
      text: '어제 빌려준 전공서적 필기노트 사진 고마워!',
      timestamp: '어제',
    },
  ],
  'room-sua': [
    {
      id: 'm-sa-1',
      roomId: 'room-sua',
      senderName: '최수아',
      isMe: false,
      text: '오늘 점심 공강 시간 12:30에 7호관 앞 어때?',
      timestamp: '11/30',
    },
  ],
};

export const INITIAL_SETTLEMENTS: SettlementCardData[] = [
  {
    id: 'settle-init-1',
    totalAmount: 48000,
    perPersonAmount: 12000,
    requesterName: '이미래 (나)',
    createdAt: '11/28',
    roomTitle: '학식 & 카페 번개 정산',
    participants: [
      { id: '이미래 (나)', name: '이미래 (나)', paid: true },
      { id: '허은채', name: '허은채', paid: true },
      { id: '김유빈', name: '김유빈', paid: true },
      { id: '윤서현', name: '윤서현', paid: true },
    ],
  },
];

export const INITIAL_ASSIGNMENTS: AssignmentItem[] = [
  {
    id: 'assign-1',
    courseName: '디지털콘텐츠라이팅',
    professorName: '윤OO 교수님',
    title: '기말고사 실습 과제',
    dueLabel: 'D-5 · 12월 11일 23:00 마감',
    status: 'pending',
    attachedFileName: '202627040이미래_기말과제',
    attachedFileSize: '3.4 MB',
    description: '브랜드 숏폼 콘텐츠 기획안 및 스토리보드 PDF 제출',
  },
  {
    id: 'assign-2',
    courseName: '퍼포먼스마케팅',
    professorName: '최OO 교수님',
    title: '메타 광고 성과 분석 리포트',
    dueLabel: 'D-8 · 12월 14일 18:00 마감',
    status: 'pending',
    description: 'ROAS 및 CTR 지표 개선안 보고서 (PDF/ZIP)',
  },
  {
    id: 'assign-3',
    courseName: '마케팅콘텐츠제작',
    professorName: '권OO 교수님',
    title: '중간평가 2차 PDF 제출',
    dueLabel: '제출 완료 · 11/13',
    status: 'submitted',
    submittedDateLabel: '제출 완료 · 11/13',
    attachedFileName: '202627040_중간평가_2차.pdf',
    attachedFileSize: '5.1 MB',
  },
  {
    id: 'assign-4',
    courseName: '소셜플랫폼 마케팅',
    professorName: '이OO 교수님',
    title: '인스타그램 릴스 채널 벤치마킹',
    dueLabel: '제출 완료 · 11/08',
    status: 'submitted',
    submittedDateLabel: '제출 완료 · 11/08',
    attachedFileName: '릴스_벤치마킹_이미래.pdf',
    attachedFileSize: '2.8 MB',
  },
  {
    id: 'assign-5',
    courseName: 'AI영상콘텐츠기획',
    professorName: '박OO 교수님',
    title: '생성형 AI 스토리보드 초안',
    dueLabel: '제출 완료 · 10/29',
    status: 'submitted',
    submittedDateLabel: '제출 완료 · 10/29',
    attachedFileName: 'AI스토리보드_초안.zip',
    attachedFileSize: '14.2 MB',
  },
  {
    id: 'assign-6',
    courseName: '인포그래픽스',
    professorName: '김OO 교수님',
    title: '캠퍼스 라이프 데이터 시각화',
    dueLabel: '제출 완료 · 10/18',
    status: 'submitted',
    submittedDateLabel: '제출 완료 · 10/18',
    attachedFileName: '인포그래픽_최종본.pdf',
    attachedFileSize: '6.4 MB',
  },
  {
    id: 'assign-7',
    courseName: '커머스기획',
    professorName: '이OO 교수님',
    title: '라이브 커머스 큐시트 작성',
    dueLabel: '제출 완료 · 10/05',
    status: 'submitted',
    submittedDateLabel: '제출 완료 · 10/05',
    attachedFileName: '라이브커머스_큐시트.pdf',
    attachedFileSize: '1.9 MB',
  },
];

export const INITIAL_ATTENDANCE_RECORDS: AttendanceRecord[] = [
  {
    id: 'att-1',
    courseName: '마케팅콘텐츠제작',
    dateLabel: '11월 27일 (금) · 권OO 교수님',
    professorName: '권OO 교수님',
    status: '출석',
  },
  {
    id: 'att-2',
    courseName: '커머스기획',
    dateLabel: '11월 26일 (목) · 이OO 교수님',
    professorName: '이OO 교수님',
    status: '지각',
  },
  {
    id: 'att-3',
    courseName: '자바스크립트',
    dateLabel: '11월 25일 (수) · 엄OO 교수님',
    professorName: '엄OO 교수님',
    status: '출석',
  },
  {
    id: 'att-4',
    courseName: '소셜플랫폼마케팅',
    dateLabel: '11월 24일 (화) · 이OO 교수님',
    professorName: '이OO 교수님',
    status: '출석',
  },
  {
    id: 'att-5',
    courseName: '디지털콘텐츠라이팅',
    dateLabel: '11월 17일 (화) · 윤OO 교수님',
    professorName: '윤OO 교수님',
    status: '결석',
    excuseSubmitted: false,
    excusePending: false,
  },
];

export const INITIAL_EXCUSE_REQUESTS: AbsenceExcuseRequest[] = [
  {
    id: 'excuse-1',
    studentLabel: '26학번 이미래',
    studentId: '202627040',
    dateLabel: '11/17',
    courseName: '디지털콘텐츠라이팅',
    reasonType: '질병/진료확인서 첨부',
    reasonNote: '고열 및 급성 인후염으로 인한 내원 진료확인서 첨부드립니다.',
    attachmentName: '진료확인서_이미래_1117.jpg',
    attachmentUrl: createDocumentPreviewSvg(
      '진료 확인서',
      '이미래 (202627040)',
      '2026년 11월 17일',
      '급성 인후염 외래 진료 및 안정 가료 요망'
    ),
    status: 'pending',
    attendanceRecordId: 'att-5',
  },
  {
    id: 'excuse-2',
    studentLabel: '25학번 정우성',
    studentId: '202527018',
    dateLabel: '12/4',
    courseName: 'UI/UX 디자인 기초',
    reasonType: '공결/행사확인서 첨부',
    reasonNote: '학과 대표 창업경진대회 본선 참가 공결 확인서 제출합니다.',
    attachmentName: '공결확인서_정우성_1204.jpg',
    attachmentUrl: createDocumentPreviewSvg(
      '공결 행사 확인서',
      '정우성 (202527018)',
      '2026년 12월 04일',
      '인하공전 산학협력 창업경진대회 본선 참가'
    ),
    status: 'pending',
  },
];

export const INITIAL_ROSTER_STUDENTS: RosterStudent[] = [
  { id: 'r-1', studentId: '202627040', name: '이미래', department: '디지털마케팅공학과', status: '출석' },
  { id: 'r-2', studentId: '202627012', name: '허은채', department: '디지털마케팅공학과', status: '출석' },
  { id: 'r-3', studentId: '202627025', name: '김유빈', department: '디지털마케팅공학과', status: '출석' },
  { id: 'r-4', studentId: '202627031', name: '윤서현', department: '디지털마케팅공학과', status: '지각' },
  { id: 'r-5', studentId: '202527018', name: '정우성', department: '디지털마케팅공학과', status: '출석' },
  { id: 'r-6', studentId: '202627044', name: '최수아', department: '디지털마케팅공학과', status: '출석' },
  { id: 'r-7', studentId: '202527009', name: '박지훈', department: '디지털마케팅공학과', status: '결석' },
];
