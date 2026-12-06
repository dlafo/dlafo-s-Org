import React, { useRef, useState } from 'react';
import {
  Bell,
  Calendar,
  Camera,
  Check,
  ChevronRight,
  Palette,
  Plus,
  Settings,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS } from '../data/initialData';
import { uploadCampusFile } from '../lib/supabase';
import type { TimetableCourse } from '../types/univ';

const THEME_PALETTE = [
  { name: '로열 블루', hex: '#2563EB' },
  { name: '인디고', hex: '#4F46E5' },
  { name: '에메랄드', hex: '#059669' },
  { name: '바이올렛', hex: '#7C3AED' },
  { name: '코랄 로즈', hex: '#E11D48' },
];

export const MyPageView: React.FC = () => {
  const {
    studentProfile,
    updateStudentProfile,
    enterPreviewMode,
    timetable,
    addTimetableCourse,
    removeTimetableCourse,
    settlements,
    friends,
    setStudentTab,
    openOrCreateFriendChat,
    showToast,
  } = useApp();

  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showTimetableModal, setShowTimetableModal] = useState(false);
  const [showSettlementsModal, setShowSettlementsModal] = useState(false);
  const [showFriendsModal, setShowFriendsModal] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);

  // Edit profile state
  const [editName, setEditName] = useState(studentProfile.name);
  const [editStudentId, setEditStudentId] = useState(studentProfile.studentId);
  const [editDept, setEditDept] = useState(studentProfile.department);
  const [editAvatar, setEditAvatar] = useState(studentProfile.avatarUrl || '');
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Bank edit state
  const [editBank, setEditBank] = useState(studentProfile.bankName);
  const [editAccount, setEditAccount] = useState(studentProfile.accountNumber);

  // Add timetable form state
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseProf, setNewCourseProf] = useState('');
  const [newCourseRoom, setNewCourseRoom] = useState('');
  const [newCourseDay, setNewCourseDay] = useState<TimetableCourse['day']>('월');
  const [newStartHour, setNewStartHour] = useState(10);
  const [newEndHour, setNewEndHour] = useState(12);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const uploaded = await uploadCampusFile(file, 'avatars');
    setEditAvatar(uploaded.url);
    e.target.value = '';
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateStudentProfile({
      name: editName.trim() || studentProfile.name,
      studentId: editStudentId.trim() || studentProfile.studentId,
      department: editDept,
      avatarUrl: editAvatar || undefined,
    });
    setShowEditProfile(false);
  };

  const handleSaveBank = (e: React.FormEvent) => {
    e.preventDefault();
    updateStudentProfile({
      bankName: editBank.trim(),
      accountNumber: editAccount.trim(),
    });
  };

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName.trim()) return;
    addTimetableCourse({
      name: newCourseName.trim(),
      professor: newCourseProf.trim() || '담당 교수님',
      room: newCourseRoom.trim() || '7호관 201',
      day: newCourseDay,
      startHour: Number(newStartHour),
      endHour: Math.max(Number(newStartHour) + 1, Number(newEndHour)),
      colorKey: 'blue',
    });
    setNewCourseName('');
    setNewCourseProf('');
    setNewCourseRoom('');
  };

  return (
    <div className="px-4 pt-4 pb-8 bg-white min-h-full space-y-5 relative">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-[20px] font-bold text-[#191F28]">마이페이지</h1>
        <button
          type="button"
          onClick={() => {
            setEditName(studentProfile.name);
            setEditStudentId(studentProfile.studentId);
            setEditDept(studentProfile.department);
            setEditAvatar(studentProfile.avatarUrl || '');
            setShowEditProfile(true);
          }}
          aria-label="설정"
          className="w-9 h-9 rounded-full bg-[#F4F6F9] flex items-center justify-center text-[#191F28] hover:bg-[#E8ECF2] cursor-pointer"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* Profile Card */}
      <div className="bg-[#F7F8FA] rounded-3xl p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-14 h-14 rounded-full bg-white border border-[#E5E8EB] flex items-center justify-center overflow-hidden shrink-0 text-[18px] font-bold text-[#333D4B]">
            {studentProfile.avatarUrl ? (
              <img
                src={studentProfile.avatarUrl}
                alt={studentProfile.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              studentProfile.name.slice(0, 1)
            )}
          </div>
          <div className="min-w-0">
            <div className="text-[16px] font-bold text-[#191F28] truncate">
              {studentProfile.name}{' '}
              <span className="text-[13px] font-medium text-[#6B7684] tabular-nums">
                · {studentProfile.studentId}
              </span>
            </div>
            <div className="text-[12.5px] text-[#4E5968] truncate mt-0.5">
              {studentProfile.admissionYear}·{studentProfile.department}
            </div>
            <div
              className="text-[12px] font-semibold mt-0.5 flex items-center gap-1"
              style={{ color: 'var(--brand-accent)' }}
            >
              <span>{studentProfile.university} 재학생 인증 완료</span>
              <Check className="w-3 h-3" strokeWidth={3} />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditName(studentProfile.name);
            setEditStudentId(studentProfile.studentId);
            setEditDept(studentProfile.department);
            setEditAvatar(studentProfile.avatarUrl || '');
            setShowEditProfile(true);
          }}
          className="px-3 py-1.5 rounded-full bg-white border border-[#E5E8EB] text-[12px] font-semibold text-[#333D4B] hover:border-[#2563EB] shrink-0 cursor-pointer"
        >
          프로필 수정
        </button>
      </div>

      {/* 내 학사·생활 바로가기 */}
      <section>
        <h2 className="text-[15px] font-bold text-[#191F28] mb-2.5">내 학사·생활 바로가기</h2>
        <div className="bg-[#F7F8FA] rounded-3xl divide-y divide-[#ECEFF4]">
          <button
            type="button"
            onClick={() => setShowTimetableModal(true)}
            className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F0F2F6] first:rounded-t-3xl transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#EFF4FF] flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4" style={{ color: 'var(--brand-accent)' }} />
              </div>
              <div>
                <div className="text-[14px] font-bold text-[#191F28]">수강 과목 및 시간표 관리</div>
                <div className="text-[11.5px] text-[#6B7684]">평상시·시험 시간표 편집</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#8B95A1]" />
          </button>

          <button
            type="button"
            onClick={() => setShowSettlementsModal(true)}
            className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F0F2F6] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#EFF4FF] flex items-center justify-center shrink-0">
                <Wallet className="w-4 h-4" style={{ color: 'var(--brand-accent)' }} />
              </div>
              <div>
                <div className="text-[14px] font-bold text-[#191F28]">1/N 정산 내역 및 내 계좌 관리</div>
                <div className="text-[11.5px] text-[#6B7684]">진행 중·완료된 모임 정산 확인</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#8B95A1]" />
          </button>

          <button
            type="button"
            onClick={() => setShowFriendsModal(true)}
            className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F0F2F6] last:rounded-b-3xl transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#EFF4FF] flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" style={{ color: 'var(--brand-accent)' }} />
              </div>
              <div>
                <div className="text-[14px] font-bold text-[#191F28]">내 친구 목록 관리</div>
                <div className="text-[11.5px] text-[#6B7684]">공강 친구·밥약 메이트 관리</div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#8B95A1]" />
          </button>
        </div>
      </section>

      {/* 앱 설정 및 커스텀 */}
      <section>
        <h2 className="text-[15px] font-bold text-[#191F28] mb-2.5">앱 설정 및 커스텀</h2>
        <div className="bg-[#F7F8FA] rounded-3xl divide-y divide-[#ECEFF4]">
          <button
            type="button"
            onClick={() => setShowThemeModal(true)}
            className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F0F2F6] first:rounded-t-3xl transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#EFF4FF] flex items-center justify-center shrink-0">
                <Palette className="w-4 h-4" style={{ color: 'var(--brand-accent)' }} />
              </div>
              <span className="text-[14px] font-bold text-[#191F28]">테마 컬러 설정</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: studentProfile.themeColor }}
              />
              <ChevronRight className="w-4 h-4 text-[#8B95A1]" />
            </div>
          </button>

          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#EFF4FF] flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4" style={{ color: 'var(--brand-accent)' }} />
              </div>
              <span className="text-[14px] font-bold text-[#191F28]">
                공지·과제·출결 푸시 알림
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={studentProfile.pushEnabled}
              onClick={() => {
                const next = !studentProfile.pushEnabled;
                updateStudentProfile({ pushEnabled: next });
                showToast(next ? '푸시 알림이 켜졌습니다.' : '푸시 알림이 꺼졌습니다.');
              }}
              className="w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0"
              style={{
                backgroundColor: studentProfile.pushEnabled ? 'var(--brand-accent)' : '#D1D6DB',
              }}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  studentProfile.pushEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* 교수 화면으로 미리보기 전환 */}
      <button
        type="button"
        onClick={() => enterPreviewMode('professor')}
        className="w-full h-12 rounded-2xl bg-[#F4F6F9] hover:bg-[#E9ECF2] text-[13.5px] font-semibold text-[#6B7684] transition-colors cursor-pointer"
      >
        교수 화면으로 미리보기 전환
      </button>

      {/* Modal: 프로필 수정 */}
      {showEditProfile && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end justify-center sm:items-center p-0 sm:p-4">
          <div className="w-full max-w-[390px] bg-white rounded-t-3xl sm:rounded-3xl p-5 animate-sheet-up">
            <div className="w-10 h-1 bg-[#E5E8EB] rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[17px] font-bold text-[#191F28]">프로필 수정</h3>
              <button
                type="button"
                onClick={() => setShowEditProfile(false)}
                className="w-8 h-8 rounded-full bg-[#F4F6F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#4E5968]" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div className="flex flex-col items-center">
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  capture="user"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  className="relative w-20 h-20 rounded-full bg-[#F4F6F9] border border-[#E5E8EB] flex items-center justify-center overflow-hidden cursor-pointer"
                >
                  {editAvatar ? (
                    <img
                      src={editAvatar}
                      alt="프로필"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[22px] font-bold text-[#333D4B]">
                      {editName.slice(0, 1)}
                    </span>
                  )}
                  <span className="absolute bottom-0 inset-x-0 bg-black/50 text-white py-1 flex items-center justify-center">
                    <Camera className="w-3.5 h-3.5" />
                  </span>
                </button>
                <span className="text-[11px] text-[#6B7684] mt-1.5">
                  사진 눌러서 카메라/앨범 변경
                </span>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#4E5968] mb-1">이름</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-11 rounded-xl border border-[#E5E8EB] px-3 text-[14px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#4E5968] mb-1">
                  학번 (변경 시 공식 학과 단톡방 자동 전환)
                </label>
                <input
                  type="text"
                  value={editStudentId}
                  onChange={(e) => setEditStudentId(e.target.value)}
                  className="w-full h-11 rounded-xl border border-[#E5E8EB] px-3 text-[14px] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#4E5968] mb-1">학과</label>
                <select
                  value={editDept}
                  onChange={(e) => setEditDept(e.target.value)}
                  className="w-full h-11 rounded-xl border border-[#E5E8EB] px-3 text-[14px]"
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full h-12 rounded-2xl text-white font-bold text-[15px] cursor-pointer"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                저장하기
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: 수강 과목 및 시간표 관리 */}
      {showTimetableModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end justify-center sm:items-center p-0 sm:p-4">
          <div className="w-full max-w-[390px] bg-white rounded-t-3xl sm:rounded-3xl p-5 animate-sheet-up max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[17px] font-bold text-[#191F28]">수강 과목 및 시간표 관리</h3>
              <button
                type="button"
                onClick={() => setShowTimetableModal(false)}
                className="w-8 h-8 rounded-full bg-[#F4F6F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#4E5968]" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-2 mb-4 flex-1">
              {timetable.map((c) => (
                <div
                  key={c.id}
                  className="bg-[#F7F8FA] rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-bold text-[#191F28] truncate">{c.name}</div>
                    <div className="text-[11.5px] text-[#6B7684] tabular-nums">
                      {c.day} {c.startHour}:00~{c.endHour}:00 · {c.room} ({c.professor})
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeTimetableCourse(c.id)}
                    aria-label="과목 삭제"
                    className="w-8 h-8 rounded-full bg-white text-rose-500 flex items-center justify-center border border-[#ECEFF4] cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddCourse} className="border-t border-[#ECEFF4] pt-3 space-y-2">
              <div className="text-[12.5px] font-bold text-[#191F28]">+ 새 수업 추가</div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newCourseName}
                  onChange={(e) => setNewCourseName(e.target.value)}
                  placeholder="과목명"
                  required
                  className="h-9 rounded-xl border border-[#E5E8EB] px-2.5 text-[12.5px]"
                />
                <input
                  type="text"
                  value={newCourseRoom}
                  onChange={(e) => setNewCourseRoom(e.target.value)}
                  placeholder="강의실 (예: 7호관 201)"
                  className="h-9 rounded-xl border border-[#E5E8EB] px-2.5 text-[12.5px]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={newCourseDay}
                  onChange={(e) => setNewCourseDay(e.target.value as TimetableCourse['day'])}
                  className="h-9 rounded-xl border border-[#E5E8EB] px-2 text-[12.5px]"
                >
                  {(['월', '화', '수', '목', '금'] as const).map((d) => (
                    <option key={d} value={d}>
                      {d}요일
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={9}
                  max={17}
                  value={newStartHour}
                  onChange={(e) => setNewStartHour(Number(e.target.value))}
                  className="h-9 rounded-xl border border-[#E5E8EB] px-2 text-[12.5px]"
                />
                <input
                  type="number"
                  min={10}
                  max={18}
                  value={newEndHour}
                  onChange={(e) => setNewEndHour(Number(e.target.value))}
                  className="h-9 rounded-xl border border-[#E5E8EB] px-2 text-[12.5px]"
                />
              </div>
              <input
                type="text"
                value={newCourseProf}
                onChange={(e) => setNewCourseProf(e.target.value)}
                placeholder="교수명 (선택)"
                className="w-full h-9 rounded-xl border border-[#E5E8EB] px-2.5 text-[12.5px]"
              />
              <button
                type="submit"
                className="w-full h-10 rounded-xl text-white text-[13px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                <Plus className="w-4 h-4" /> 시간표에 추가
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: 1/N 정산 내역 및 계좌 관리 */}
      {showSettlementsModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end justify-center sm:items-center p-0 sm:p-4">
          <div className="w-full max-w-[390px] bg-white rounded-t-3xl sm:rounded-3xl p-5 animate-sheet-up max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[17px] font-bold text-[#191F28]">1/N 정산 내역 및 내 계좌</h3>
              <button
                type="button"
                onClick={() => setShowSettlementsModal(false)}
                className="w-8 h-8 rounded-full bg-[#F4F6F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#4E5968]" />
              </button>
            </div>

            <form onSubmit={handleSaveBank} className="bg-[#EFF4FF] rounded-2xl p-3.5 mb-4 space-y-2">
              <div className="text-[12px] font-bold text-[#2563EB]">정산 받을 내 계좌</div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editBank}
                  onChange={(e) => setEditBank(e.target.value)}
                  className="w-28 h-9 rounded-xl bg-white border border-[#DCE7FF] px-2.5 text-[13px] font-semibold"
                />
                <input
                  type="text"
                  value={editAccount}
                  onChange={(e) => setEditAccount(e.target.value)}
                  className="flex-1 h-9 rounded-xl bg-white border border-[#DCE7FF] px-2.5 text-[13px] tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="w-full h-9 rounded-xl text-white text-[12.5px] font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                계좌 정보 저장
              </button>
            </form>

            <div className="overflow-y-auto space-y-2.5 flex-1">
              {settlements.map((s) => {
                const paidCount = s.participants.filter((p) => p.paid).length;
                return (
                  <div key={s.id} className="bg-[#F7F8FA] rounded-2xl p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[14px] font-bold text-[#191F28]">{s.roomTitle}</span>
                      <span className="text-[11px] font-semibold text-[#6B7684]">{s.createdAt}</span>
                    </div>
                    <div className="text-[12.5px] text-[#4E5968] mt-1 tabular-nums">
                      총 {s.totalAmount.toLocaleString()}원 · 1인당{' '}
                      <strong className="text-[#2563EB]">{s.perPersonAmount.toLocaleString()}원</strong>
                    </div>
                    <div className="text-[11.5px] text-[#6B7684] mt-1 tabular-nums">
                      송금 현황: {paidCount}/{s.participants.length}명 완료
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal: 내 친구 목록 관리 */}
      {showFriendsModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end justify-center sm:items-center p-0 sm:p-4">
          <div className="w-full max-w-[390px] bg-white rounded-t-3xl sm:rounded-3xl p-5 animate-sheet-up max-h-[82vh] flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[17px] font-bold text-[#191F28]">내 친구 목록 ({friends.length}명)</h3>
              <button
                type="button"
                onClick={() => setShowFriendsModal(false)}
                className="w-8 h-8 rounded-full bg-[#F4F6F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#4E5968]" />
              </button>
            </div>
            <div className="overflow-y-auto space-y-2 flex-1">
              {friends.map((f) => (
                <div
                  key={f.id}
                  className="bg-[#F7F8FA] rounded-2xl px-3.5 py-2.5 flex items-center justify-between"
                >
                  <div>
                    <div className="text-[14px] font-bold text-[#191F28]">
                      {f.name}{' '}
                      <span className="text-[11.5px] font-normal text-[#6B7684]">
                        {f.admissionYear}·{f.department}
                      </span>
                    </div>
                    <div className="text-[11.5px] text-[#6B7684]">{f.statusLabel}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowFriendsModal(false);
                      openOrCreateFriendChat(f);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white border border-[#E5E8EB] text-[11.5px] font-bold text-[#2563EB] cursor-pointer"
                  >
                    1:1 채팅
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setShowFriendsModal(false);
                setStudentTab('chat');
              }}
              className="w-full h-11 rounded-2xl text-white text-[13.5px] font-bold mt-3 cursor-pointer"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            >
              채팅 · 친구 탭으로 이동
            </button>
          </div>
        </div>
      )}

      {/* Modal: 테마 컬러 설정 */}
      {showThemeModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end justify-center sm:items-center p-0 sm:p-4">
          <div className="w-full max-w-[390px] bg-white rounded-t-3xl sm:rounded-3xl p-5 animate-sheet-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[17px] font-bold text-[#191F28]">테마 컬러 설정</h3>
              <button
                type="button"
                onClick={() => setShowThemeModal(false)}
                className="w-8 h-8 rounded-full bg-[#F4F6F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#4E5968]" />
              </button>
            </div>
            <div className="space-y-2">
              {THEME_PALETTE.map((color) => {
                const selected = studentProfile.themeColor === color.hex;
                return (
                  <button
                    key={color.hex}
                    type="button"
                    onClick={() => {
                      updateStudentProfile({ themeColor: color.hex });
                      setShowThemeModal(false);
                    }}
                    className={`w-full px-4 py-3 rounded-2xl flex items-center justify-between border cursor-pointer ${
                      selected ? 'bg-[#F8FAFF] border-[#2563EB]' : 'bg-[#F7F8FA] border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="w-6 h-6 rounded-full"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span className="text-[14px] font-bold text-[#191F28]">{color.name}</span>
                    </div>
                    {selected && <Check className="w-4 h-4 text-[#2563EB]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
