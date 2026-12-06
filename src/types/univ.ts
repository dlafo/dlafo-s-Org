export type UserRole = 'student' | 'professor';

export type ScreenMode = 'onboarding' | 'student' | 'professor';

export type StudentTab = 'home' | 'chat' | 'assignments' | 'attendance' | 'mypage';

export type ProfessorTab = 'dashboard' | 'attendance' | 'assignments' | 'mypage';

export type NoticeType = '휴강' | '보강' | '시험' | '안내';

export interface UserProfile {
  role: UserRole;
  name: string;
  university: string;
  email: string;
  studentId: string;
  admissionYear: string; // e.g., '26학번'
  department: string;
  avatarUrl?: string;
  bankName: string;
  accountNumber: string;
  pushEnabled: boolean;
  themeColor: string;
}

export interface NoticeItem {
  id: string;
  type: NoticeType;
  courseName: string;
  professorName: string;
  dateLabel: string; // e.g. '12.01 (화)'
  timeLabel: string; // e.g. '오늘 16:20'
  dayOfWeek: '월' | '화' | '수' | '목' | '금';
  message: string;
  createdAt: string;
  autoReflected: boolean;
}

export interface TimetableCourse {
  id: string;
  name: string;
  professor: string;
  room: string;
  day: '월' | '화' | '수' | '목' | '금';
  startHour: number; // e.g. 10.5 for 10:30
  endHour: number;   // e.g. 13.0 for 13:00
  colorKey: 'purple' | 'red' | 'blue' | 'amber' | 'mint' | 'pink' | 'yellow';
  statusBadge?: NoticeType;
}

export interface FriendItem {
  id: string;
  name: string;
  admissionYear: string;
  department: string;
  isFreeNow: boolean;
  statusLabel: string; // e.g. '~15:00 공강', '수업 중', '도서관 열람실'
  statusMessage: string;
  avatarColor: string;
  avatarUrl?: string;
}

export interface SettlementParticipant {
  id: string;
  name: string;
  paid: boolean;
}

export interface SettlementCardData {
  id: string;
  totalAmount: number;
  perPersonAmount: number;
  participants: SettlementParticipant[];
  requesterName: string;
  createdAt: string;
  roomTitle: string;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  senderName: string;
  isMe: boolean;
  text: string;
  timestamp: string;
  imageUrl?: string;
  settlement?: SettlementCardData;
}

export interface ChatRoom {
  id: string;
  title: string;
  category: 'official' | 'group' | 'direct';
  memberCount: number;
  unreadCount: number;
  lastMessage: string;
  lastTime: string;
  isPinnedOfficial?: boolean;
  officialKey?: string; // e.g. '26학번-디지털마케팅공학과'
  targetFriendId?: string;
  participants: string[];
  avatarText: string;
  avatarBg: string;
}

export interface AssignmentItem {
  id: string;
  courseName: string;
  professorName: string;
  title: string;
  dueLabel: string; // e.g. 'D-5 · 12월 11일 23:00 마감'
  status: 'pending' | 'submitted';
  submittedDateLabel?: string;
  attachedFileName?: string;
  attachedFileSize?: string;
  attachedFilePreview?: string;
  description?: string;
}

export type AttendanceStatus = '출석' | '지각' | '결석' | '출석(공결)';

export interface AttendanceRecord {
  id: string;
  courseName: string;
  dateLabel: string;
  professorName: string;
  status: AttendanceStatus;
  excuseSubmitted?: boolean;
  excusePending?: boolean;
}

export interface AbsenceExcuseRequest {
  id: string;
  studentLabel: string; // e.g., '26학번 이미래'
  studentId: string;
  dateLabel: string; // e.g., '11/17'
  courseName: string;
  reasonType: string; // e.g., '질병/진료확인서'
  reasonNote: string;
  attachmentName: string;
  attachmentUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  attendanceRecordId?: string;
}

export interface RosterStudent {
  id: string;
  studentId: string;
  name: string;
  department: string;
  status: '출석' | '지각' | '결석';
}
