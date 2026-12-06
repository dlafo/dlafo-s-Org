import React from 'react';
import {
  ClipboardCheck,
  ClipboardList,
  Home,
  MessageSquare,
  User,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { OnboardingScreen } from './components/OnboardingScreen';
import { ProfessorView } from './components/ProfessorView';
import { StudentHome } from './components/StudentHome';
import { ChatView } from './components/ChatView';
import { AssignmentsView } from './components/AssignmentsView';
import { AttendanceView } from './components/AttendanceView';
import { MyPageView } from './components/MyPageView';

const StudentShell: React.FC = () => {
  const { studentTab, setStudentTab, activeChatRoomId, setActiveChatRoomId, chatRooms, assignments } =
    useApp();

  const totalUnread = chatRooms.reduce((acc, r) => acc + r.unreadCount, 0);
  const pendingAssigns = assignments.filter((a) => a.status === 'pending').length;

  const isInsideChatRoom = studentTab === 'chat' && Boolean(activeChatRoomId);

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div className={`flex-1 overflow-y-auto no-scrollbar ${isInsideChatRoom ? '' : 'pb-16'}`}>
        {studentTab === 'home' && <StudentHome />}
        {studentTab === 'chat' && <ChatView />}
        {studentTab === 'assignments' && <AssignmentsView />}
        {studentTab === 'attendance' && <AttendanceView />}
        {studentTab === 'mypage' && <MyPageView />}
      </div>

      {!isInsideChatRoom && (
        <nav className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-[#F0F2F5] grid grid-cols-5 h-16 px-1 z-30">
          {[
            { key: 'home' as const, label: '홈', icon: Home, badge: 0 },
            { key: 'chat' as const, label: '채팅', icon: MessageSquare, badge: totalUnread },
            { key: 'assignments' as const, label: '과제·학사', icon: ClipboardList, badge: pendingAssigns },
            { key: 'attendance' as const, label: '출결', icon: ClipboardCheck, badge: 0 },
            { key: 'mypage' as const, label: '마이', icon: User, badge: 0 },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = studentTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setStudentTab(tab.key);
                  if (tab.key !== 'chat') setActiveChatRoomId(null);
                }}
                className="relative flex flex-col items-center justify-center gap-1 cursor-pointer"
                style={{ color: active ? 'var(--brand-accent)' : '#8B95A1' }}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.8} />
                  {tab.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#EF4444] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                      {tab.badge}
                    </span>
                  )}
                </div>
                <span className={`text-[10px] whitespace-nowrap ${active ? 'font-bold' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
};

const PhoneFrameShell: React.FC = () => {
  const { screenMode, setScreenMode, enterPreviewMode, toastMessage } = useApp();

  return (
    <div className="min-h-screen w-full bg-[#F1F5F9] flex flex-col items-center justify-center sm:py-6 sm:px-4">
      {/* Desktop Top Quick Switcher outside phone frame for effortless testing */}
      <div className="hidden sm:flex items-center gap-2 mb-3 bg-white/90 backdrop-blur-sm border border-[#E2E8F0] rounded-full px-3 py-1.5 shadow-xs">
        <span className="text-[12px] font-bold text-[#191F28] px-2">마이 유니브 (My Univ.)</span>
        <span className="text-[#CBD5E1]">|</span>
        <button
          type="button"
          onClick={() => setScreenMode('onboarding')}
          className={`px-3 py-1 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
            screenMode === 'onboarding'
              ? 'bg-[#191F28] text-white'
              : 'text-[#64748B] hover:text-[#191F28]'
          }`}
        >
          온보딩
        </button>
        <button
          type="button"
          onClick={() => enterPreviewMode('student')}
          className={`px-3 py-1 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
            screenMode === 'student'
              ? 'text-white'
              : 'text-[#64748B] hover:text-[#191F28]'
          }`}
          style={screenMode === 'student' ? { backgroundColor: 'var(--brand-accent)' } : undefined}
        >
          학생 모드
        </button>
        <button
          type="button"
          onClick={() => enterPreviewMode('professor')}
          className={`px-3 py-1 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
            screenMode === 'professor'
              ? 'bg-[#1E3A8A] text-white'
              : 'text-[#64748B] hover:text-[#191F28]'
          }`}
        >
          교수자 모드
        </button>
      </div>

      {/* 390px Smartphone Frame */}
      <div className="w-full h-[100dvh] sm:w-[390px] sm:h-[820px] sm:max-h-[88vh] bg-white sm:rounded-[44px] sm:border-[8px] sm:border-[#1E293B] sm:shadow-[0_24px_60px_rgba(15,23,42,0.16)] overflow-hidden relative flex flex-col">
        {/* Subtle Phone Top Status / Dynamic Island on Desktop */}
        <div className="hidden sm:flex items-center justify-between px-6 pt-2.5 pb-1 bg-white shrink-0 select-none">
          <span className="text-[11px] font-bold text-[#191F28] tabular-nums">9:41</span>
          <div className="w-20 h-4 bg-[#191F28] rounded-full" />
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-bold text-[#191F28]">5G</span>
            <div className="w-5 h-2.5 rounded-[3px] border border-[#191F28] p-[1px]">
              <div className="w-full h-full bg-[#191F28] rounded-[1px]" />
            </div>
          </div>
        </div>

        {/* Toast Notification inside Phone Frame */}
        {toastMessage && (
          <div className="absolute top-12 left-4 right-4 z-[60] pointer-events-none flex justify-center">
            <div className="bg-[#191F28]/92 text-white text-[12.5px] font-semibold px-4 py-2.5 rounded-2xl shadow-lg text-center animate-sheet-up">
              {toastMessage}
            </div>
          </div>
        )}

        {/* Active Screen */}
        <main className="flex-1 overflow-y-auto no-scrollbar relative">
          {screenMode === 'onboarding' && <OnboardingScreen />}
          {screenMode === 'student' && <StudentShell />}
          {screenMode === 'professor' && <ProfessorView />}
        </main>

        {/* Home Indicator Bar */}
        <div className="hidden sm:flex justify-center py-1.5 bg-white shrink-0">
          <div className="w-28 h-1 rounded-full bg-[#CBD5E1]" />
        </div>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <PhoneFrameShell />
    </AppProvider>
  );
}
