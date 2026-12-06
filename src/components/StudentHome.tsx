import React, { useState } from 'react';
import {
  BadgeCheck,
  Bell,
  Calendar,
  Clock,
  MapPin,
  MessageSquare,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { TimetableCourse } from '../types/univ';

const DAYS: Array<'월' | '화' | '수' | '목' | '금'> = ['월', '화', '수', '목', '금'];
const HOUR_LABELS = [9, 11, 13, 15, 17];
const START_HOUR = 9;
const END_HOUR = 18;
const TOTAL_HOURS = END_HOUR - START_HOUR; // 9 hours
const GRID_HEIGHT = 315; // px for compact 390px viewport fit matching student 2-1.png

const COLOR_STYLES: Record<
  TimetableCourse['colorKey'],
  { bg: string; border: string; text: string }
> = {
  purple: { bg: '#EFE9FF', border: '#E2D6FF', text: '#5B21B6' },
  red: { bg: '#FCECEC', border: '#E8A5A5', text: '#991B1B' },
  blue: { bg: '#DCEBFF', border: '#C7DFFF', text: '#1E40AF' },
  amber: { bg: '#FDF1C8', border: '#F5E1A4', text: '#92400E' },
  mint: { bg: '#D1F7E5', border: '#B6ECD3', text: '#065F46' },
  pink: { bg: '#FFE4E8', border: '#FACCD4', text: '#9F1239' },
  yellow: { bg: '#FCF2C5', border: '#F2E39E', text: '#854D0E' },
};

function formatHourRange(start: number, end: number): string {
  const fmt = (h: number) => {
    const hrs = Math.floor(h);
    const mins = Math.round((h - hrs) * 60);
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  };
  return `${fmt(start)} ~ ${fmt(end)}`;
}

export const StudentHome: React.FC = () => {
  const {
    studentProfile,
    notices,
    friends,
    timetable,
    setStudentTab,
    openOrCreateFriendChat,
    assignments,
  } = useApp();

  const [selectedCourse, setSelectedCourse] = useState<TimetableCourse | null>(null);
  const [showNoticeDrawer, setShowNoticeDrawer] = useState(false);

  const latestNotice = notices[0];
  const freeFriends = friends.filter((f) => f.isFreeNow).slice(0, 3);
  const pendingAssignmentCount = assignments.filter((a) => a.status === 'pending').length;

  return (
    <div className="px-4 pt-3.5 pb-6 space-y-5 bg-white">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 bg-[#F4F6F9] px-3 py-1.5 rounded-full max-w-[82%]">
          <BadgeCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-accent)' }} />
          <span className="text-[13px] font-semibold text-[#333D4B] truncate">
            {studentProfile.university} · {studentProfile.department}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowNoticeDrawer(true)}
          aria-label="학사 알림 보기"
          className="relative w-10 h-10 rounded-full bg-[#F4F6F9] flex items-center justify-center hover:bg-[#E8ECF2] transition-colors cursor-pointer shrink-0"
        >
          <Bell className="w-5 h-5 text-[#191F28]" />
          {notices.length > 0 && (
            <span
              className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full ring-2 ring-[#F4F6F9]"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            />
          )}
        </button>
      </div>

      {/* Top Notice Banner */}
      {latestNotice && (
        <button
          type="button"
          onClick={() => setShowNoticeDrawer(true)}
          className="w-full text-left bg-[#EFF4FF] rounded-3xl p-4 transition-transform active:scale-[0.99] cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2.5">
            <span
              className="inline-flex items-center gap-1 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            >
              <Calendar className="w-3 h-3" />
              시간표 자동 반영됨
            </span>
            <span className="text-[12px] font-medium text-[#6B7684] tabular-nums">
              {latestNotice.dateLabel}
            </span>
          </div>
          <p className="text-[15.5px] font-bold text-[#191F28] leading-snug">
            {latestNotice.message}
          </p>
        </button>
      )}

      {/* 지금 공강인 친구 */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <h2 className="text-[16px] font-bold text-[#191F28]">지금 공강인 친구</h2>
            <span className="text-[14px] font-bold tabular-nums" style={{ color: 'var(--brand-accent)' }}>
              ({freeFriends.length}명)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setStudentTab('chat')}
            className="inline-flex items-center gap-1 bg-[#EFF4FF] px-3 py-1.5 rounded-full text-[12px] font-semibold cursor-pointer hover:bg-[#E0EAFF] transition-colors"
            style={{ color: 'var(--brand-accent)' }}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            밥약 채팅
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {freeFriends.map((friend) => (
            <button
              key={friend.id}
              type="button"
              onClick={() =>
                openOrCreateFriendChat(friend, `${friend.name}아 지금 공강이면 같이 밥 먹을래?`)
              }
              className="bg-[#F7F8FA] hover:bg-[#EFF2F6] rounded-3xl py-3.5 px-2 flex flex-col items-center text-center transition-colors cursor-pointer active:scale-[0.98]"
            >
              <div className="relative mb-2">
                <div
                  className="w-12 h-12 rounded-full bg-white border border-[#E5E8EB] flex items-center justify-center text-[14px] font-bold text-[#333D4B]"
                >
                  {friend.avatarUrl ? (
                    <img
                      src={friend.avatarUrl}
                      alt={friend.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    friend.name.slice(0, 1)
                  )}
                </div>
                <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-[#065F46] border-2 border-white" />
              </div>
              <div className="text-[13px] font-bold text-[#191F28]">{friend.name}</div>
              <div className="text-[11px] text-[#6B7684] mt-0.5 tabular-nums">{friend.statusLabel}</div>
            </button>
          ))}
        </div>
      </section>

      {/* 이번 주 시간표 */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[16px] font-bold text-[#191F28]">이번 주 시간표</h2>
          <span className="text-[12px] font-medium text-[#8B95A1]">2026년 2학기</span>
        </div>

        <div className="bg-[#F8FAFC] border border-[#EEF1F5] rounded-3xl p-3">
          {/* Day Headers */}
          <div className="grid grid-cols-[28px_repeat(5,1fr)] gap-1 pb-2 border-b border-[#ECEFF4]">
            <div />
            {DAYS.map((day) => (
              <div
                key={day}
                className={`text-center text-[12px] font-semibold ${
                  day === '화' ? 'font-bold' : 'text-[#6B7684]'
                }`}
                style={day === '화' ? { color: 'var(--brand-accent)' } : undefined}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Timetable Grid Body */}
          <div
            className="grid grid-cols-[28px_repeat(5,1fr)] gap-1 relative mt-2"
            style={{ height: `${GRID_HEIGHT}px` }}
          >
            {/* Left Hour Axis */}
            <div className="relative h-full">
              {HOUR_LABELS.map((hr) => {
                const topPx = ((hr - START_HOUR) / TOTAL_HOURS) * GRID_HEIGHT;
                return (
                  <span
                    key={hr}
                    style={{ top: `${topPx}px` }}
                    className="absolute left-0 text-[11px] font-medium text-[#8B95A1] tabular-nums leading-none"
                  >
                    {String(hr).padStart(2, '0')}
                  </span>
                );
              })}
            </div>

            {/* 5 Day Columns */}
            {DAYS.map((day) => {
              const dayCourses = timetable.filter((c) => c.day === day);
              return (
                <div key={day} className="relative h-full">
                  {dayCourses.map((course) => {
                    const top = ((course.startHour - START_HOUR) / TOTAL_HOURS) * GRID_HEIGHT;
                    const height = ((course.endHour - course.startHour) / TOTAL_HOURS) * GRID_HEIGHT;
                    const style = COLOR_STYLES[course.colorKey] || COLOR_STYLES.blue;
                    const isCancelled = course.statusBadge === '휴강';

                    return (
                      <button
                        key={course.id}
                        type="button"
                        onClick={() => setSelectedCourse(course)}
                        style={{
                          top: `${top}px`,
                          height: `${Math.max(height - 3, 44)}px`,
                          backgroundColor: isCancelled ? '#FCECEC' : style.bg,
                          borderColor: isCancelled ? '#DC2626' : style.border,
                        }}
                        className="absolute left-0 right-0 rounded-lg border px-1.5 py-1.5 text-left flex flex-col justify-between overflow-hidden transition-transform active:scale-[0.97] cursor-pointer"
                      >
                        <div
                          className="text-[10.5px] font-bold leading-[1.2] break-keep"
                          style={{ color: isCancelled ? '#991B1B' : style.text }}
                        >
                          {course.name}
                        </div>

                        {course.statusBadge ? (
                          <span
                            className={`inline-block self-start px-1.5 py-0.5 rounded text-[9.5px] font-bold text-white ${
                              course.statusBadge === '휴강'
                                ? 'bg-[#C81E1E]'
                                : course.statusBadge === '보강'
                                ? 'bg-[#2563EB]'
                                : 'bg-[#D97706]'
                            }`}
                          >
                            {course.statusBadge}
                          </span>
                        ) : (
                          <div
                            className="text-[9.5px] font-medium leading-[1.15] opacity-85 truncate"
                            style={{ color: style.text }}
                          >
                            {course.room}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Course Detail Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end justify-center sm:items-center p-0 sm:p-4">
          <div className="w-full max-w-[390px] bg-white rounded-t-3xl sm:rounded-3xl p-5 animate-sheet-up">
            <div className="w-10 h-1 bg-[#E5E8EB] rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[12px] font-semibold text-[#2563EB]">
                    {selectedCourse.day}요일 수업
                  </span>
                  {selectedCourse.statusBadge && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                      {selectedCourse.statusBadge} 공지됨
                    </span>
                  )}
                </div>
                <h3 className="text-[18px] font-bold text-[#191F28]">{selectedCourse.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                className="w-8 h-8 rounded-full bg-[#F4F6F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#4E5968]" />
              </button>
            </div>

            <div className="bg-[#F4F6F9] rounded-2xl p-3.5 space-y-2.5 text-[13px] text-[#333D4B]">
              <div className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-[#6B7684]" />
                <span>담당 교수: <strong>{selectedCourse.professor}</strong></span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#6B7684]" />
                <span>강의실: <strong>{selectedCourse.room}</strong></span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#6B7684]" />
                <span className="tabular-nums">
                  수업 시간: <strong>{selectedCourse.day} {formatHourRange(selectedCourse.startHour, selectedCourse.endHour)}</strong>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mt-4">
              <button
                type="button"
                onClick={() => {
                  setSelectedCourse(null);
                  setStudentTab('attendance');
                }}
                className="h-11 rounded-2xl bg-[#F4F6F9] text-[13px] font-bold text-[#333D4B] cursor-pointer"
              >
                출결 현황 보기
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCourse(null);
                  setStudentTab('assignments');
                }}
                className="h-11 rounded-2xl text-white text-[13px] font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                과제 확인 ({pendingAssignmentCount})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Drawer */}
      {showNoticeDrawer && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end justify-center sm:items-center p-0 sm:p-4">
          <div className="w-full max-w-[390px] bg-white rounded-t-3xl sm:rounded-3xl p-5 animate-sheet-up max-h-[75vh] flex flex-col">
            <div className="w-10 h-1 bg-[#E5E8EB] rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[17px] font-bold text-[#191F28]">학사 공지 및 알림</h3>
              <button
                type="button"
                onClick={() => setShowNoticeDrawer(false)}
                className="w-8 h-8 rounded-full bg-[#F4F6F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#4E5968]" />
              </button>
            </div>
            <div className="overflow-y-auto space-y-2.5">
              {notices.map((n) => (
                <div key={n.id} className="bg-[#EFF4FF] rounded-2xl p-3.5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-[#2563EB]">
                      [{n.type}] {n.courseName}
                    </span>
                    <span className="text-[11px] text-[#6B7684]">{n.dateLabel}</span>
                  </div>
                  <p className="text-[13.5px] font-semibold text-[#191F28]">{n.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
