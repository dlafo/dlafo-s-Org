import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  buildOfficialChatRoom,
  extractStudentId,
  INITIAL_ASSIGNMENTS,
  INITIAL_ATTENDANCE_RECORDS,
  INITIAL_CHAT_ROOMS,
  INITIAL_EXCUSE_REQUESTS,
  INITIAL_FRIENDS,
  INITIAL_MESSAGES,
  INITIAL_NOTICES,
  INITIAL_PROFESSOR_PROFILE,
  INITIAL_ROSTER_STUDENTS,
  INITIAL_SETTLEMENTS,
  INITIAL_STUDENT_PROFILE,
  INITIAL_TIMETABLE,
  parseAdmissionYear,
} from '../data/initialData';
import { loadStateFromSupabase, syncStateToSupabase } from '../lib/supabase';
import type {
  AbsenceExcuseRequest,
  AssignmentItem,
  AttendanceRecord,
  ChatMessage,
  ChatRoom,
  FriendItem,
  NoticeItem,
  NoticeType,
  ProfessorTab,
  RosterStudent,
  ScreenMode,
  SettlementCardData,
  StudentTab,
  TimetableCourse,
  UserProfile,
} from '../types/univ';

interface PersistedUnivState {
  screenMode: ScreenMode;
  studentProfile: UserProfile;
  professorProfile: UserProfile;
  notices: NoticeItem[];
  timetable: TimetableCourse[];
  friends: FriendItem[];
  chatRooms: ChatRoom[];
  messages: Record<string, ChatMessage[]>;
  settlements: SettlementCardData[];
  assignments: AssignmentItem[];
  attendanceRecords: AttendanceRecord[];
  baseAttendanceCount: number;
  baseLateCount: number;
  baseAbsentCount: number;
  excuseRequests: AbsenceExcuseRequest[];
  roster: RosterStudent[];
}

const STORAGE_KEY = 'my_univ_state_v1';

const DEFAULT_PERSISTED_STATE: PersistedUnivState = {
  screenMode: 'onboarding',
  studentProfile: INITIAL_STUDENT_PROFILE,
  professorProfile: INITIAL_PROFESSOR_PROFILE,
  notices: INITIAL_NOTICES,
  timetable: INITIAL_TIMETABLE,
  friends: INITIAL_FRIENDS,
  chatRooms: INITIAL_CHAT_ROOMS,
  messages: INITIAL_MESSAGES,
  settlements: INITIAL_SETTLEMENTS,
  assignments: INITIAL_ASSIGNMENTS,
  attendanceRecords: INITIAL_ATTENDANCE_RECORDS,
  baseAttendanceCount: 94,
  baseLateCount: 1,
  baseAbsentCount: 1,
  excuseRequests: INITIAL_EXCUSE_REQUESTS,
  roster: INITIAL_ROSTER_STUDENTS,
};

interface AppContextValue {
  screenMode: ScreenMode;
  setScreenMode: (mode: ScreenMode) => void;
  studentTab: StudentTab;
  setStudentTab: (tab: StudentTab) => void;
  professorTab: ProfessorTab;
  setProfessorTab: (tab: ProfessorTab) => void;
  activeChatRoomId: string | null;
  setActiveChatRoomId: (roomId: string | null) => void;
  openSettlementSheetOnEnter: boolean;
  setOpenSettlementSheetOnEnter: (val: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  studentProfile: UserProfile;
  professorProfile: UserProfile;
  notices: NoticeItem[];
  timetable: TimetableCourse[];
  friends: FriendItem[];
  chatRooms: ChatRoom[];
  messages: Record<string, ChatMessage[]>;
  settlements: SettlementCardData[];
  assignments: AssignmentItem[];
  attendanceRecords: AttendanceRecord[];
  attendanceSummary: { present: number; late: number; absent: number; rate: number };
  excuseRequests: AbsenceExcuseRequest[];
  roster: RosterStudent[];

  completeOnboarding: (params: {
    role: 'student' | 'professor';
    university: string;
    email: string;
    department: string;
    name?: string;
  }) => void;
  enterPreviewMode: (role: 'student' | 'professor') => void;
  updateStudentProfile: (updates: Partial<UserProfile>) => void;
  addNotice: (params: {
    type: NoticeType;
    courseName: string;
    dateLabel: string;
    timeLabel: string;
    dayOfWeek: '월' | '화' | '수' | '목' | '금';
  }) => void;
  addAssignment: (params: {
    courseName: string;
    title: string;
    dueLabel: string;
    description?: string;
  }) => void;
  attachAssignmentFile: (assignmentId: string, fileName: string, fileSize: string, previewUrl?: string) => void;
  submitAssignment: (assignmentId: string) => void;
  submitAbsenceExcuse: (params: {
    attendanceRecordId?: string;
    courseName: string;
    dateLabel: string;
    reasonType: string;
    reasonNote: string;
    attachmentName: string;
    attachmentUrl: string;
  }) => void;
  handleExcuseDecision: (excuseId: string, decision: 'approved' | 'rejected') => void;
  approveAllExcuses: () => void;
  updateRosterStatus: (studentId: string, status: '출석' | '지각' | '결석') => void;
  sendMessage: (roomId: string, text: string, imageUrl?: string) => void;
  sendSettlementRequest: (roomId: string, totalAmount: number, participantNames: string[]) => void;
  toggleSettlementPaid: (roomId: string, messageId: string, settlementId: string, participantName: string) => void;
  openOrCreateFriendChat: (friend: FriendItem, initialMessage?: string) => void;
  addFriend: (name: string, admissionYear: string, department: string, statusMessage: string) => void;
  createGroupChatRoom: (title: string, selectedFriendNames: string[]) => void;
  addTimetableCourse: (course: Omit<TimetableCourse, 'id'>) => void;
  removeTimetableCourse: (courseId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedUnivState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_PERSISTED_STATE, ...JSON.parse(saved) };
      }
    } catch {
      // ignore
    }
    return DEFAULT_PERSISTED_STATE;
  });

  const [studentTab, setStudentTab] = useState<StudentTab>('home');
  const [professorTab, setProfessorTab] = useState<ProfessorTab>('dashboard');
  const [activeChatRoomId, setActiveChatRoomId] = useState<string | null>(null);
  const [openSettlementSheetOnEnter, setOpenSettlementSheetOnEnter] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    let mounted = true;
    loadStateFromSupabase<PersistedUnivState>(STORAGE_KEY, DEFAULT_PERSISTED_STATE).then((loaded) => {
      if (mounted && loaded) {
        setState((prev) => ({ ...prev, ...loaded }));
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    syncStateToSupabase(STORAGE_KEY, state);
  }, [state]);

  // Apply dynamic theme color CSS variables
  useEffect(() => {
    const accent = state.studentProfile.themeColor || '#2563EB';
    document.documentElement.style.setProperty('--brand-accent', accent);
  }, [state.studentProfile.themeColor]);

  const ensureOfficialRoomInState = (
    rooms: ChatRoom[],
    messages: Record<string, ChatMessage[]>,
    admissionYear: string,
    department: string
  ) => {
    const officialKey = `${admissionYear}-${department}`;
    const existing = rooms.find((r) => r.officialKey === officialKey);
    const cleaned = rooms.filter((r) => !r.isPinnedOfficial);

    if (existing) {
      const pinned = { ...existing, isPinnedOfficial: true };
      return {
        rooms: [pinned, ...cleaned],
        messages,
        assignedTitle: pinned.title,
      };
    }

    const newOfficial = buildOfficialChatRoom(admissionYear, department);
    const newMessages = {
      ...messages,
      [newOfficial.id]: messages[newOfficial.id] || [
        {
          id: `m-off-${Date.now()}`,
          roomId: newOfficial.id,
          senderName: '학과 조교',
          isMe: false,
          text: `안녕하세요! ${admissionYear} ${department} 공식 단톡방에 자동 입장되었습니다.`,
          timestamp: '방금',
        },
      ],
    };

    return {
      rooms: [newOfficial, ...cleaned],
      messages: newMessages,
      assignedTitle: newOfficial.title,
    };
  };

  const completeOnboarding: AppContextValue['completeOnboarding'] = ({
    role,
    university,
    email,
    department,
    name,
  }) => {
    if (role === 'professor') {
      setState((prev) => ({
        ...prev,
        screenMode: 'professor',
        professorProfile: {
          ...prev.professorProfile,
          university,
          email,
          department: department || prev.professorProfile.department,
          name: name?.trim() ? name.trim() : prev.professorProfile.name,
        },
      }));
      setProfessorTab('dashboard');
      showToast('교수자 인증이 완료되었습니다.');
      return;
    }

    const parsedYear = parseAdmissionYear(email);
    const parsedId = extractStudentId(email);
    const targetDept = department || '디지털마케팅공학과';

    setState((prev) => {
      const { rooms, messages, assignedTitle } = ensureOfficialRoomInState(
        prev.chatRooms,
        prev.messages,
        parsedYear,
        targetDept
      );
      showToast(`${assignedTitle}에 자동 입장되었습니다.`);
      return {
        ...prev,
        screenMode: 'student',
        studentProfile: {
          ...prev.studentProfile,
          university,
          email,
          studentId: parsedId,
          admissionYear: parsedYear,
          department: targetDept,
          name: name?.trim() ? name.trim() : prev.studentProfile.name,
        },
        chatRooms: rooms,
        messages,
      };
    });
    setStudentTab('home');
    setActiveChatRoomId(null);
  };

  const enterPreviewMode: AppContextValue['enterPreviewMode'] = (role) => {
    if (role === 'professor') {
      setState((prev) => ({ ...prev, screenMode: 'professor' }));
      setProfessorTab('dashboard');
      showToast('교수 화면 미리보기로 전환되었습니다.');
    } else {
      setState((prev) => {
        const { rooms, messages } = ensureOfficialRoomInState(
          prev.chatRooms,
          prev.messages,
          prev.studentProfile.admissionYear,
          prev.studentProfile.department
        );
        return {
          ...prev,
          screenMode: 'student',
          chatRooms: rooms,
          messages,
        };
      });
      setStudentTab('home');
      setActiveChatRoomId(null);
      showToast('학생 화면 미리보기로 전환되었습니다.');
    }
  };

  const updateStudentProfile: AppContextValue['updateStudentProfile'] = (updates) => {
    setState((prev) => {
      const nextProfile: UserProfile = {
        ...prev.studentProfile,
        ...updates,
      };
      if (updates.studentId) {
        nextProfile.admissionYear = parseAdmissionYear(updates.studentId);
      }

      const deptOrYearChanged =
        nextProfile.admissionYear !== prev.studentProfile.admissionYear ||
        nextProfile.department !== prev.studentProfile.department;

      if (deptOrYearChanged) {
        const { rooms, messages, assignedTitle } = ensureOfficialRoomInState(
          prev.chatRooms,
          prev.messages,
          nextProfile.admissionYear,
          nextProfile.department
        );
        showToast(`${assignedTitle}으로 자동 전환되었습니다.`);
        return {
          ...prev,
          studentProfile: nextProfile,
          chatRooms: rooms,
          messages,
        };
      }

      showToast('프로필이 저장되었습니다.');
      return {
        ...prev,
        studentProfile: nextProfile,
      };
    });
  };

  const addNotice: AppContextValue['addNotice'] = ({ type, courseName, dateLabel, timeLabel, dayOfWeek }) => {
    setState((prev) => {
      const newNotice: NoticeItem = {
        id: `notice-${Date.now()}`,
        type,
        courseName,
        professorName: prev.professorProfile.name,
        dateLabel,
        timeLabel,
        dayOfWeek,
        message: `${timeLabel} ${courseName} ${type} 안내 - ${prev.professorProfile.name}`,
        createdAt: '방금 전',
        autoReflected: true,
      };

      const updatedTimetable = prev.timetable.map((course) => {
        const normalizedTarget = courseName.replace(/\s+/g, '');
        const normalizedCourse = course.name.replace(/\s+/g, '');
        if (normalizedCourse.includes(normalizedTarget) || normalizedTarget.includes(normalizedCourse)) {
          return {
            ...course,
            statusBadge: type,
          };
        }
        return course;
      });

      return {
        ...prev,
        notices: [newNotice, ...prev.notices],
        timetable: updatedTimetable,
      };
    });
    showToast(`${courseName} ${type} 공지가 학생 시간표에 즉시 반영되었습니다.`);
  };

  const addAssignment: AppContextValue['addAssignment'] = ({ courseName, title, dueLabel, description }) => {
    setState((prev) => {
      const newItem: AssignmentItem = {
        id: `assign-${Date.now()}`,
        courseName,
        professorName: prev.professorProfile.name,
        title,
        dueLabel,
        status: 'pending',
        description,
      };
      return {
        ...prev,
        assignments: [newItem, ...prev.assignments],
      };
    });
    showToast('새 과제가 학생 과제 목록에 등록되었습니다.');
  };

  const attachAssignmentFile: AppContextValue['attachAssignmentFile'] = (
    assignmentId,
    fileName,
    fileSize,
    previewUrl
  ) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === assignmentId
          ? {
              ...a,
              attachedFileName: fileName,
              attachedFileSize: fileSize,
              attachedFilePreview: previewUrl,
            }
          : a
      ),
    }));
  };

  const submitAssignment: AppContextValue['submitAssignment'] = (assignmentId) => {
    const today = new Date();
    const label = `제출 완료 · ${today.getMonth() + 1}/${today.getDate()}`;
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === assignmentId
          ? {
              ...a,
              status: 'submitted',
              submittedDateLabel: label,
              dueLabel: label,
            }
          : a
      ),
    }));
    showToast('과제 파일이 성공적으로 제출되었습니다.');
  };

  const submitAbsenceExcuse: AppContextValue['submitAbsenceExcuse'] = ({
    attendanceRecordId,
    courseName,
    dateLabel,
    reasonType,
    reasonNote,
    attachmentName,
    attachmentUrl,
  }) => {
    setState((prev) => {
      const newReq: AbsenceExcuseRequest = {
        id: `excuse-${Date.now()}`,
        studentLabel: `${prev.studentProfile.admissionYear} ${prev.studentProfile.name}`,
        studentId: prev.studentProfile.studentId,
        dateLabel,
        courseName,
        reasonType: `${reasonType} 첨부`,
        reasonNote,
        attachmentName,
        attachmentUrl,
        status: 'pending',
        attendanceRecordId,
      };

      const updatedRecords = prev.attendanceRecords.map((r) =>
        r.id === attendanceRecordId ? { ...r, excuseSubmitted: true, excusePending: true } : r
      );

      return {
        ...prev,
        excuseRequests: [newReq, ...prev.excuseRequests],
        attendanceRecords: updatedRecords,
      };
    });
    showToast('결석 사유서가 교수님께 제출되었습니다.');
  };

  const handleExcuseDecision: AppContextValue['handleExcuseDecision'] = (excuseId, decision) => {
    setState((prev) => {
      const target = prev.excuseRequests.find((e) => e.id === excuseId);
      if (!target || target.status !== 'pending') return prev;

      const updatedRequests = prev.excuseRequests.map((e) =>
        e.id === excuseId ? { ...e, status: decision } : e
      );

      let nextRecords = prev.attendanceRecords;
      let nextPresent = prev.baseAttendanceCount;
      let nextAbsent = prev.baseAbsentCount;

      if (decision === 'approved') {
        const isTargetStudent =
          target.studentId === prev.studentProfile.studentId ||
          target.studentLabel.includes(prev.studentProfile.name);

        if (isTargetStudent) {
          nextPresent = prev.baseAttendanceCount + 1;
          nextAbsent = Math.max(0, prev.baseAbsentCount - 1);
          nextRecords = prev.attendanceRecords.map((r) => {
            if (
              (target.attendanceRecordId && r.id === target.attendanceRecordId) ||
              (r.courseName === target.courseName && r.status === '결석')
            ) {
              return { ...r, status: '출석(공결)', excuseSubmitted: true, excusePending: false };
            }
            return r;
          });
        }
      } else {
        nextRecords = prev.attendanceRecords.map((r) =>
          target.attendanceRecordId && r.id === target.attendanceRecordId
            ? { ...r, excusePending: false, excuseSubmitted: false }
            : r
        );
      }

      return {
        ...prev,
        excuseRequests: updatedRequests,
        attendanceRecords: nextRecords,
        baseAttendanceCount: nextPresent,
        baseAbsentCount: nextAbsent,
      };
    });

    showToast(
      decision === 'approved'
        ? '결석 사유서가 승인되어 출석(공결)으로 반영되었습니다.'
        : '결석 사유서가 반려되었습니다.'
    );
  };

  const approveAllExcuses = () => {
    setState((prev) => {
      const pending = prev.excuseRequests.filter((e) => e.status === 'pending');
      if (pending.length === 0) return prev;

      let nextPresent = prev.baseAttendanceCount;
      let nextAbsent = prev.baseAbsentCount;
      let nextRecords = [...prev.attendanceRecords];

      for (const req of pending) {
        const isTargetStudent =
          req.studentId === prev.studentProfile.studentId ||
          req.studentLabel.includes(prev.studentProfile.name);
        if (isTargetStudent) {
          nextPresent += 1;
          nextAbsent = Math.max(0, nextAbsent - 1);
          nextRecords = nextRecords.map((r) => {
            if (
              (req.attendanceRecordId && r.id === req.attendanceRecordId) ||
              (r.courseName === req.courseName && r.status === '결석')
            ) {
              return { ...r, status: '출석(공결)', excuseSubmitted: true, excusePending: false };
            }
            return r;
          });
        }
      }

      return {
        ...prev,
        excuseRequests: prev.excuseRequests.map((e) =>
          e.status === 'pending' ? { ...e, status: 'approved' } : e
        ),
        attendanceRecords: nextRecords,
        baseAttendanceCount: nextPresent,
        baseAbsentCount: nextAbsent,
      };
    });
    showToast('대기 중인 모든 사유서를 일괄 승인했습니다.');
  };

  const updateRosterStatus: AppContextValue['updateRosterStatus'] = (studentId, status) => {
    setState((prev) => ({
      ...prev,
      roster: prev.roster.map((s) => (s.id === studentId ? { ...s, status } : s)),
    }));
  };

  const sendMessage: AppContextValue['sendMessage'] = (roomId, text, imageUrl) => {
    if (!text.trim() && !imageUrl) return;
    const now = new Date();
    const hours = now.getHours();
    const mins = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${hours >= 12 ? '오후' : '오전'} ${hours > 12 ? hours - 12 : hours || 12}:${mins}`;

    setState((prev) => {
      const newMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        roomId,
        senderName: prev.studentProfile.name,
        isMe: true,
        text: text.trim() || (imageUrl ? '사진을 보냈습니다.' : ''),
        timestamp: timeStr,
        imageUrl,
      };

      const existingMsgs = prev.messages[roomId] || [];
      return {
        ...prev,
        messages: {
          ...prev.messages,
          [roomId]: [...existingMsgs, newMsg],
        },
        chatRooms: prev.chatRooms.map((room) =>
          room.id === roomId
            ? {
                ...room,
                lastMessage: newMsg.imageUrl && !text.trim() ? '사진을 보냈습니다.' : newMsg.text,
                lastTime: '방금',
                unreadCount: 0,
              }
            : room
        ),
      };
    });
  };

  const sendSettlementRequest: AppContextValue['sendSettlementRequest'] = (
    roomId,
    totalAmount,
    participantNames
  ) => {
    if (participantNames.length === 0 || totalAmount <= 0) return;
    const perPerson = Math.round(totalAmount / participantNames.length);
    const now = new Date();
    const dateLabel = `${now.getMonth() + 1}/${now.getDate()}`;

    setState((prev) => {
      const room = prev.chatRooms.find((r) => r.id === roomId);
      const settlement: SettlementCardData = {
        id: `settle-${Date.now()}`,
        totalAmount,
        perPersonAmount: perPerson,
        requesterName: `${prev.studentProfile.name} (나)`,
        createdAt: dateLabel,
        roomTitle: room?.title || '모임 정산',
        participants: participantNames.map((name) => ({
          id: name,
          name,
          paid: name.includes('(나)'),
        })),
      };

      const newMsg: ChatMessage = {
        id: `msg-settle-${Date.now()}`,
        roomId,
        senderName: prev.studentProfile.name,
        isMe: true,
        text: `1/N 정산 요청 (${totalAmount.toLocaleString()}원 / ${participantNames.length}명)`,
        timestamp: '방금',
        settlement,
      };

      return {
        ...prev,
        messages: {
          ...prev.messages,
          [roomId]: [...(prev.messages[roomId] || []), newMsg],
        },
        settlements: [settlement, ...prev.settlements],
        chatRooms: prev.chatRooms.map((r) =>
          r.id === roomId
            ? {
                ...r,
                lastMessage: `1/N 정산 요청: 1인당 ${perPerson.toLocaleString()}원`,
                lastTime: '방금',
                unreadCount: 0,
              }
            : r
        ),
      };
    });
    showToast('채팅방에 1/N 정산 요청을 보냈습니다.');
  };

  const toggleSettlementPaid: AppContextValue['toggleSettlementPaid'] = (
    roomId,
    messageId,
    settlementId,
    participantName
  ) => {
    setState((prev) => {
      const updateParticipants = (s: SettlementCardData): SettlementCardData => ({
        ...s,
        participants: s.participants.map((p) =>
          p.name === participantName ? { ...p, paid: !p.paid } : p
        ),
      });

      return {
        ...prev,
        messages: {
          ...prev.messages,
          [roomId]: (prev.messages[roomId] || []).map((m) =>
            m.id === messageId && m.settlement
              ? { ...m, settlement: updateParticipants(m.settlement) }
              : m
          ),
        },
        settlements: prev.settlements.map((s) =>
          s.id === settlementId ? updateParticipants(s) : s
        ),
      };
    });
  };

  const openOrCreateFriendChat: AppContextValue['openOrCreateFriendChat'] = (friend, initialMessage) => {
    let targetRoomId = '';
    setState((prev) => {
      const existing = prev.chatRooms.find(
        (r) =>
          r.category === 'direct' &&
          (r.targetFriendId === friend.id || r.title === friend.name)
      );

      if (existing) {
        targetRoomId = existing.id;
        const updatedMsgs = initialMessage
          ? {
              ...prev.messages,
              [existing.id]: [
                ...(prev.messages[existing.id] || []),
                {
                  id: `msg-${Date.now()}`,
                  roomId: existing.id,
                  senderName: prev.studentProfile.name,
                  isMe: true,
                  text: initialMessage,
                  timestamp: '방금',
                },
              ],
            }
          : prev.messages;
        return {
          ...prev,
          messages: updatedMsgs,
          chatRooms: prev.chatRooms.map((r) =>
            r.id === existing.id
              ? {
                  ...r,
                  unreadCount: 0,
                  lastMessage: initialMessage || r.lastMessage,
                  lastTime: initialMessage ? '방금' : r.lastTime,
                }
              : r
          ),
        };
      }

      const newRoomId = `room-direct-${friend.id}-${Date.now()}`;
      targetRoomId = newRoomId;
      const starterText = initialMessage || `${friend.name}님과의 1:1 대화가 시작되었습니다.`;
      const newRoom: ChatRoom = {
        id: newRoomId,
        title: friend.name,
        category: 'direct',
        memberCount: 2,
        unreadCount: 0,
        lastMessage: starterText,
        lastTime: '방금',
        targetFriendId: friend.id,
        participants: [`${prev.studentProfile.name} (나)`, friend.name],
        avatarText: friend.name.slice(-2),
        avatarBg: '#2563EB',
      };

      const firstMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        roomId: newRoomId,
        senderName: prev.studentProfile.name,
        isMe: true,
        text: initialMessage || `안녕 ${friend.name}! 지금 공강이면 밥 먹을래?`,
        timestamp: '방금',
      };

      return {
        ...prev,
        chatRooms: [prev.chatRooms[0], newRoom, ...prev.chatRooms.slice(1)],
        messages: {
          ...prev.messages,
          [newRoomId]: [firstMsg],
        },
      };
    });

    setStudentTab('chat');
    setTimeout(() => {
      if (targetRoomId) setActiveChatRoomId(targetRoomId);
    }, 0);
  };

  const addFriend: AppContextValue['addFriend'] = (name, admissionYear, department, statusMessage) => {
    if (!name.trim()) return;
    const colors = ['#DBEAFE', '#FCE7F3', '#DCFCE7', '#EDE9FE', '#FEF3C7'];
    const newFriend: FriendItem = {
      id: `f-${Date.now()}`,
      name: name.trim(),
      admissionYear: admissionYear || '26학번',
      department: department || '디지털마케팅공학과',
      isFreeNow: true,
      statusLabel: '방금 활동',
      statusMessage: statusMessage.trim() || '캠퍼스 라이프 즐기는 중',
      avatarColor: colors[Math.floor(Math.random() * colors.length)],
    };
    setState((prev) => ({
      ...prev,
      friends: [newFriend, ...prev.friends],
    }));
    showToast(`${newFriend.name} 님이 친구 목록에 추가되었습니다.`);
  };

  const createGroupChatRoom: AppContextValue['createGroupChatRoom'] = (title, selectedFriendNames) => {
    if (!title.trim()) return;
    const newId = `room-grp-${Date.now()}`;
    setState((prev) => {
      const participants = [`${prev.studentProfile.name} (나)`, ...selectedFriendNames];
      const newRoom: ChatRoom = {
        id: newId,
        title: title.trim(),
        category: 'group',
        memberCount: participants.length,
        unreadCount: 0,
        lastMessage: '새 모임 채팅방이 개설되었습니다.',
        lastTime: '방금',
        participants,
        avatarText: title.trim().slice(0, 2),
        avatarBg: '#2563EB',
      };
      return {
        ...prev,
        chatRooms: [prev.chatRooms[0], newRoom, ...prev.chatRooms.slice(1)],
        messages: {
          ...prev.messages,
          [newId]: [
            {
              id: `msg-${Date.now()}`,
              roomId: newId,
              senderName: prev.studentProfile.name,
              isMe: true,
              text: `${title.trim()} 채팅방을 만들었어요!`,
              timestamp: '방금',
            },
          ],
        },
      };
    });
    setActiveChatRoomId(newId);
    showToast('새 채팅방이 생성되었습니다.');
  };

  const addTimetableCourse: AppContextValue['addTimetableCourse'] = (course) => {
    setState((prev) => ({
      ...prev,
      timetable: [...prev.timetable, { ...course, id: `tt-${Date.now()}` }],
    }));
    showToast(`${course.name} 강의가 시간표에 추가되었습니다.`);
  };

  const removeTimetableCourse: AppContextValue['removeTimetableCourse'] = (courseId) => {
    setState((prev) => ({
      ...prev,
      timetable: prev.timetable.filter((c) => c.id !== courseId),
    }));
    showToast('시간표에서 강의가 삭제되었습니다.');
  };

  const attendanceSummary = useMemo(() => {
    const present = state.baseAttendanceCount;
    const late = state.baseLateCount;
    const absent = state.baseAbsentCount;
    const total = present + late + absent;
    const rate = total > 0 ? Math.round(((present + late * 0.5) / total) * 100) : 100;
    return { present, late, absent, rate };
  }, [state.baseAttendanceCount, state.baseLateCount, state.baseAbsentCount]);

  return (
    <AppContext.Provider
      value={{
        screenMode: state.screenMode,
        setScreenMode: (mode) => setState((prev) => ({ ...prev, screenMode: mode })),
        studentTab,
        setStudentTab,
        professorTab,
        setProfessorTab,
        activeChatRoomId,
        setActiveChatRoomId,
        openSettlementSheetOnEnter,
        setOpenSettlementSheetOnEnter,
        toastMessage,
        showToast,
        studentProfile: state.studentProfile,
        professorProfile: state.professorProfile,
        notices: state.notices,
        timetable: state.timetable,
        friends: state.friends,
        chatRooms: state.chatRooms,
        messages: state.messages,
        settlements: state.settlements,
        assignments: state.assignments,
        attendanceRecords: state.attendanceRecords,
        attendanceSummary,
        excuseRequests: state.excuseRequests,
        roster: state.roster,
        completeOnboarding,
        enterPreviewMode,
        updateStudentProfile,
        addNotice,
        addAssignment,
        attachAssignmentFile,
        submitAssignment,
        submitAbsenceExcuse,
        handleExcuseDecision,
        approveAllExcuses,
        updateRosterStatus,
        sendMessage,
        sendSettlementRequest,
        toggleSettlementPaid,
        openOrCreateFriendChat,
        addFriend,
        createGroupChatRoom,
        addTimetableCourse,
        removeTimetableCourse,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
