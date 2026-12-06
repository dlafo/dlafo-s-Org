import React, { useState } from 'react';
import {
  ArrowRightLeft,
  CalendarPlus,
  Check,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Eye,
  GraduationCap,
  LayoutGrid,
  Megaphone,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AbsenceExcuseRequest, NoticeType } from '../types/univ';

export const ProfessorView: React.FC = () => {
  const {
    professorProfile,
    professorTab,
    setProfessorTab,
    enterPreviewMode,
    excuseRequests,
    handleExcuseDecision,
    approveAllExcuses,
    addNotice,
    addAssignment,
    assignments,
    roster,
    updateRosterStatus,
    notices,
    showToast,
  } = useApp();

  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [showRosterModal, setShowRosterModal] = useState(false);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [previewExcuse, setPreviewExcuse] = useState<AbsenceExcuseRequest | null>(null);

  // Notice Form State
  const [noticeType, setNoticeType] = useState<NoticeType>('휴강');
  const [noticeCourse, setNoticeCourse] = useState('디지털콘텐츠라이팅');
  const [noticeDay, setNoticeDay] = useState<'월' | '화' | '수' | '목' | '금'>('화');
  const [noticeDateLabel, setNoticeDateLabel] = useState('12.01 (화)');
  const [noticeTimeLabel, setNoticeTimeLabel] = useState('오늘 16:20');

  // Assignment Form State
  const [assignCourse, setAssignCourse] = useState('디지털콘텐츠라이팅');
  const [assignTitle, setAssignTitle] = useState('');
  const [assignDue, setAssignDue] = useState('D-7 · 12월 13일 23:00 마감');
  const [assignDesc, setAssignDesc] = useState('');

  const pendingExcuses = excuseRequests.filter((e) => e.status === 'pending');
  const processedExcuses = excuseRequests.filter((e) => e.status !== 'pending');

  const handleSubmitNotice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeCourse.trim()) return;
    addNotice({
      type: noticeType,
      courseName: noticeCourse.trim(),
      dateLabel: noticeDateLabel.trim() || '오늘',
      timeLabel: noticeTimeLabel.trim() || '오늘',
      dayOfWeek: noticeDay,
    });
    setShowNoticeModal(false);
  };

  const handleSubmitAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTitle.trim()) return;
    addAssignment({
      courseName: assignCourse.trim() || '디지털콘텐츠라이팅',
      title: assignTitle.trim(),
      dueLabel: assignDue.trim() || 'D-7 · 12월 13일 23:00 마감',
      description: assignDesc.trim(),
    });
    setAssignTitle('');
    setAssignDesc('');
    setShowAssignmentModal(false);
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Top Professor Badge Header */}
      <div className="px-4 pt-3.5 pb-2.5 flex items-center justify-between bg-white sticky top-0 z-20">
        <button
          type="button"
          onClick={() => enterPreviewMode('student')}
          title="클릭 시 학생 모드로 전환"
          className="inline-flex items-center gap-1.5 bg-[#1E3A8A] text-white text-[12px] font-semibold px-3.5 py-1.5 rounded-full hover:bg-[#172E6E] transition-colors cursor-pointer"
        >
          <GraduationCap className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            교수자 모드 · {professorProfile.name} ({professorProfile.department})
          </span>
        </button>
      </div>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-24">
        {professorTab === 'dashboard' && (
          <div className="space-y-6 pt-2">
            {/* 빠른 학사 관리 */}
            <section>
              <h2 className="text-[17px] font-bold text-[#191F28] mb-3">빠른 학사 관리</h2>

              {/* + 공지 작성 Card */}
              <button
                type="button"
                onClick={() => setShowNoticeModal(true)}
                className="w-full text-left bg-[#EFF4FF] border border-[#DCE7FF] rounded-3xl p-4 flex items-center gap-3.5 mb-3 hover:bg-[#E5EEFF] transition-colors cursor-pointer active:scale-[0.99]"
              >
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: 'var(--brand-accent)' }}
                >
                  <Megaphone className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[16px] font-bold text-[#191F28]">+ 공지 작성</div>
                  <div className="text-[12px] text-[#6B7684] truncate mt-0.5">
                    휴강 / 보강 / 시험 일정 공지 → 학생 시간표 자동 반영
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--brand-accent)' }} />
              </button>

              {/* 2-Col Quick Actions */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setShowRosterModal(true)}
                  className="text-left bg-[#F4F6F9] hover:bg-[#ECEFF4] rounded-3xl p-4 transition-colors cursor-pointer active:scale-[0.99]"
                >
                  <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center mb-3 border border-[#E5E8EB]">
                    <UserCheck className="w-4 h-4" style={{ color: 'var(--brand-accent)' }} />
                  </div>
                  <div className="text-[14px] font-bold text-[#191F28]">실시간 출결 체크</div>
                  <div className="text-[11px] text-[#6B7684] mt-0.5">오늘 강의 출석부 열기</div>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAssignmentModal(true)}
                  className="text-left bg-[#F4F6F9] hover:bg-[#ECEFF4] rounded-3xl p-4 transition-colors cursor-pointer active:scale-[0.99]"
                >
                  <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center mb-3 border border-[#E5E8EB]">
                    <CalendarPlus className="w-4 h-4" style={{ color: 'var(--brand-accent)' }} />
                  </div>
                  <div className="text-[14px] font-bold text-[#191F28]">+ 새 과제 등록</div>
                  <div className="text-[11px] text-[#6B7684] mt-0.5">마감일 및 제출 양식 설정</div>
                </button>
              </div>
            </section>

            {/* 결석 사유서 승인 대기 */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[17px] font-bold text-[#191F28]">
                  결석 사유서 승인 대기 ({pendingExcuses.length}건)
                </h2>
                {pendingExcuses.length > 0 && (
                  <button
                    type="button"
                    onClick={approveAllExcuses}
                    className="text-[13px] font-semibold cursor-pointer hover:underline"
                    style={{ color: 'var(--brand-accent)' }}
                  >
                    원터치 승인
                  </button>
                )}
              </div>

              {pendingExcuses.length === 0 ? (
                <div className="bg-[#F4F6F9] rounded-3xl p-6 text-center">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                    <Check className="w-5 h-5" />
                  </div>
                  <p className="text-[14px] font-semibold text-[#191F28]">
                    모든 결석 사유서가 처리되었습니다
                  </p>
                  <p className="text-[12px] text-[#6B7684] mt-1">
                    승인된 건은 학생 출석부에 공결로 자동 반영됩니다.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingExcuses.map((req) => (
                    <div key={req.id} className="bg-[#F4F6F9] rounded-3xl p-4">
                      <div className="text-[14px] font-bold text-[#191F28] leading-snug">
                        {req.studentLabel} · {req.dateLabel} {req.courseName} 결석 · [{req.reasonType}]
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="text-[12px] text-[#6B7684] truncate">{req.reasonNote}</span>
                        <button
                          type="button"
                          onClick={() => setPreviewExcuse(req)}
                          className="inline-flex items-center gap-1 text-[12px] font-semibold shrink-0 px-2.5 py-1 rounded-lg bg-white border border-[#E5E8EB] text-[#333D4B] hover:border-[#2563EB] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          증빙사진 확인
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5 mt-3.5">
                        <button
                          type="button"
                          onClick={() => handleExcuseDecision(req.id, 'rejected')}
                          className="h-10 rounded-2xl bg-white border border-[#E5E8EB] text-[13px] font-semibold text-[#4E5968] hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          반려
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExcuseDecision(req.id, 'approved')}
                          className="h-10 rounded-2xl text-white text-[13px] font-semibold transition-transform active:scale-[0.98] cursor-pointer"
                          style={{ backgroundColor: 'var(--brand-accent)' }}
                        >
                          승인 (출석 인정)
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* 최근 발행한 공지 요약 */}
              {notices.length > 0 && (
                <div className="mt-5">
                  <h3 className="text-[14px] font-bold text-[#4E5968] mb-2">최근 학생 시간표 반영 공지</h3>
                  <div className="space-y-2">
                    {notices.slice(0, 3).map((n) => (
                      <div
                        key={n.id}
                        className="bg-[#F8FAFF] border border-[#DCE7FF] rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <span className="text-[11px] font-bold text-[#2563EB] mr-1.5">[{n.type}]</span>
                          <span className="text-[13px] font-semibold text-[#191F28] truncate">
                            {n.courseName} ({n.dateLabel})
                          </span>
                        </div>
                        <span className="text-[11px] text-[#6B7684] shrink-0">{n.createdAt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {professorTab === 'attendance' && (
          <div className="space-y-5 pt-2">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-[#191F28]">출결 · 사유서 통합 관리</h2>
              <button
                type="button"
                onClick={() => setShowRosterModal(true)}
                className="text-[13px] font-semibold text-[#2563EB] cursor-pointer"
              >
                오늘 출석부 열기
              </button>
            </div>

            <div className="bg-[#F4F6F9] rounded-3xl p-4 space-y-2.5">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[14px] font-bold text-[#191F28]">디지털콘텐츠라이팅 출석부</span>
                <span className="text-[12px] text-[#6B7684] tabular-nums">총 {roster.length}명</span>
              </div>
              {roster.map((stu) => (
                <div
                  key={stu.id}
                  className="bg-white rounded-2xl px-3.5 py-2.5 flex items-center justify-between border border-[#E5E8EB]"
                >
                  <div>
                    <div className="text-[14px] font-semibold text-[#191F28]">
                      {stu.name} <span className="text-[12px] text-[#8B95A1] tabular-nums">{stu.studentId}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {(['출석', '지각', '결석'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateRosterStatus(stu.id, st)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                          stu.status === st
                            ? st === '출석'
                              ? 'bg-[#2563EB] text-white'
                              : st === '지각'
                              ? 'bg-amber-500 text-white'
                              : 'bg-rose-500 text-white'
                            : 'bg-[#F4F6F9] text-[#6B7684]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <h3 className="text-[15px] font-bold text-[#191F28] mb-2.5">
                처리 완료된 사유서 ({processedExcuses.length}건)
              </h3>
              {processedExcuses.length === 0 ? (
                <p className="text-[13px] text-[#8B95A1]">아직 처리 완료된 사유서가 없습니다.</p>
              ) : (
                <div className="space-y-2">
                  {processedExcuses.map((req) => (
                    <div
                      key={req.id}
                      className="bg-[#F4F6F9] rounded-2xl p-3.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold text-[#191F28] truncate">
                          {req.studentLabel} · {req.courseName} ({req.dateLabel})
                        </div>
                        <div className="text-[12px] text-[#6B7684]">{req.reasonType}</div>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                          req.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {req.status === 'approved' ? '출석 인정' : '반려됨'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {professorTab === 'assignments' && (
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-bold text-[#191F28]">과제 관리 ({assignments.length})</h2>
              <button
                type="button"
                onClick={() => setShowAssignmentModal(true)}
                className="px-3.5 py-1.5 rounded-full text-white text-[12px] font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                + 새 과제 등록
              </button>
            </div>
            <div className="space-y-2.5">
              {assignments.map((a) => (
                <div key={a.id} className="bg-[#F4F6F9] rounded-2xl p-4">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[12px] font-semibold text-[#2563EB]">{a.courseName}</span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        a.status === 'submitted'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-50 text-rose-600'
                      }`}
                    >
                      {a.status === 'submitted' ? '학생 제출 완료' : a.dueLabel}
                    </span>
                  </div>
                  <div className="text-[15px] font-bold text-[#191F28]">{a.title}</div>
                  {a.attachedFileName && (
                    <div className="text-[12px] text-[#6B7684] mt-1">
                      제출 파일: {a.attachedFileName} ({a.attachedFileSize})
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {professorTab === 'mypage' && (
          <div className="space-y-4 pt-2">
            <h2 className="text-[18px] font-bold text-[#191F28]">교수 마이페이지</h2>
            <div className="bg-[#F4F6F9] rounded-3xl p-4 flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-full bg-[#1E3A8A] text-white flex items-center justify-center font-bold text-[18px]">
                윤
              </div>
              <div>
                <div className="text-[16px] font-bold text-[#191F28]">{professorProfile.name}</div>
                <div className="text-[13px] text-[#6B7684]">
                  {professorProfile.university} · {professorProfile.department}
                </div>
                <div className="text-[12px] text-[#2563EB] font-medium mt-0.5">{professorProfile.email}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => enterPreviewMode('student')}
              className="w-full h-12 rounded-2xl bg-[#F4F6F9] hover:bg-[#E9ECF2] text-[14px] font-semibold text-[#333D4B] flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowRightLeft className="w-4 h-4" />
              학생 화면으로 미리보기 전환
            </button>
          </div>
        )}
      </div>

      {/* Bottom 4-Tab Bar */}
      <nav className="absolute bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-[#F0F2F5] grid grid-cols-4 h-16 px-2 z-30">
        {[
          { key: 'dashboard' as const, label: '대시보드', icon: LayoutGrid },
          { key: 'attendance' as const, label: '출결·사유서', icon: ClipboardCheck },
          { key: 'assignments' as const, label: '과제관리', icon: ClipboardList },
          { key: 'mypage' as const, label: '마이', icon: User },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = professorTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setProfessorTab(tab.key)}
              className="flex flex-col items-center justify-center gap-1 cursor-pointer"
              style={{ color: active ? 'var(--brand-accent)' : '#8B95A1' }}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.8} />
              <span className={`text-[10px] ${active ? 'font-bold' : 'font-medium'}`}>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modal: + 공지 작성 */}
      {showNoticeModal && (
        <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end">
          <div className="w-full bg-white rounded-t-3xl p-5 animate-sheet-up max-h-[85%] overflow-y-auto">
            <div className="w-10 h-1 bg-[#E5E8EB] rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[17px] font-bold text-[#191F28]">+ 학사 공지 작성</h3>
              <button
                type="button"
                onClick={() => setShowNoticeModal(false)}
                className="w-8 h-8 rounded-full bg-[#F4F6F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#4E5968]" />
              </button>
            </div>
            <form onSubmit={handleSubmitNotice} className="space-y-3.5">
              <div>
                <label className="block text-[12px] font-semibold text-[#4E5968] mb-1.5">공지 유형</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['휴강', '보강', '시험'] as NoticeType[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setNoticeType(t)}
                      className={`h-10 rounded-xl text-[13px] font-bold border cursor-pointer ${
                        noticeType === t
                          ? 'bg-[#2563EB] text-white border-[#2563EB]'
                          : 'bg-[#F4F6F9] text-[#4E5968] border-transparent'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#4E5968] mb-1.5">과목명</label>
                <select
                  value={noticeCourse}
                  onChange={(e) => setNoticeCourse(e.target.value)}
                  className="w-full h-11 rounded-xl border border-[#E5E8EB] px-3 text-[14px] font-medium text-[#191F28]"
                >
                  <option value="디지털콘텐츠라이팅">디지털콘텐츠라이팅</option>
                  <option value="소셜플랫폼 마케팅">소셜플랫폼 마케팅</option>
                  <option value="AI영상콘텐츠기획">AI영상콘텐츠기획</option>
                  <option value="퍼포먼스마케팅">퍼포먼스마케팅</option>
                  <option value="커머스기획">커머스기획</option>
                  <option value="마케팅콘텐츠제작">마케팅콘텐츠제작</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[12px] font-semibold text-[#4E5968] mb-1.5">요일</label>
                  <select
                    value={noticeDay}
                    onChange={(e) => setNoticeDay(e.target.value as '월' | '화' | '수' | '목' | '금')}
                    className="w-full h-11 rounded-xl border border-[#E5E8EB] px-3 text-[14px]"
                  >
                    {(['월', '화', '수', '목', '금'] as const).map((d) => (
                      <option key={d} value={d}>
                        {d}요일
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#4E5968] mb-1.5">날짜</label>
                  <input
                    type="text"
                    value={noticeDateLabel}
                    onChange={(e) => setNoticeDateLabel(e.target.value)}
                    placeholder="12.01 (화)"
                    className="w-full h-11 rounded-xl border border-[#E5E8EB] px-3 text-[14px]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#4E5968] mb-1.5">시간 / 안내 문구</label>
                <input
                  type="text"
                  value={noticeTimeLabel}
                  onChange={(e) => setNoticeTimeLabel(e.target.value)}
                  placeholder="오늘 16:20"
                  className="w-full h-11 rounded-xl border border-[#E5E8EB] px-3 text-[14px]"
                />
              </div>
              <button
                type="submit"
                className="w-full h-12 rounded-2xl text-white font-bold text-[15px] cursor-pointer"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                공지 등록 및 학생 시간표 즉시 반영
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: 실시간 출결 체크 */}
      {showRosterModal && (
        <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end">
          <div className="w-full bg-white rounded-t-3xl p-5 animate-sheet-up max-h-[82%] flex flex-col">
            <div className="w-10 h-1 bg-[#E5E8EB] rounded-full mx-auto mb-4 shrink-0" />
            <div className="flex items-center justify-between mb-3 shrink-0">
              <div>
                <h3 className="text-[17px] font-bold text-[#191F28]">실시간 출결 체크</h3>
                <p className="text-[12px] text-[#6B7684]">디지털콘텐츠라이팅 · 7호관 302호</p>
              </div>
              <button
                type="button"
                onClick={() => setShowRosterModal(false)}
                className="w-8 h-8 rounded-full bg-[#F4F6F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#4E5968]" />
              </button>
            </div>
            <div className="overflow-y-auto space-y-2 flex-1 pr-1">
              {roster.map((stu) => (
                <div
                  key={stu.id}
                  className="bg-[#F4F6F9] rounded-2xl px-3.5 py-2.5 flex items-center justify-between"
                >
                  <div>
                    <div className="text-[14px] font-bold text-[#191F28]">{stu.name}</div>
                    <div className="text-[11px] text-[#6B7684] tabular-nums">{stu.studentId}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    {(['출석', '지각', '결석'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateRosterStatus(stu.id, st)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer ${
                          stu.status === st
                            ? st === '출석'
                              ? 'bg-[#2563EB] text-white'
                              : st === '지각'
                              ? 'bg-amber-500 text-white'
                              : 'bg-rose-500 text-white'
                            : 'bg-white text-[#6B7684]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                showToast('오늘 강의 출석부가 저장되었습니다.');
                setShowRosterModal(false);
              }}
              className="w-full h-12 rounded-2xl text-white font-bold text-[15px] mt-4 shrink-0 cursor-pointer"
              style={{ backgroundColor: 'var(--brand-accent)' }}
            >
              출석부 저장하기
            </button>
          </div>
        </div>
      )}

      {/* Modal: + 새 과제 등록 */}
      {showAssignmentModal && (
        <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end">
          <div className="w-full bg-white rounded-t-3xl p-5 animate-sheet-up">
            <div className="w-10 h-1 bg-[#E5E8EB] rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[17px] font-bold text-[#191F28]">+ 새 과제 등록</h3>
              <button
                type="button"
                onClick={() => setShowAssignmentModal(false)}
                className="w-8 h-8 rounded-full bg-[#F4F6F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#4E5968]" />
              </button>
            </div>
            <form onSubmit={handleSubmitAssignment} className="space-y-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#4E5968] mb-1">과목명</label>
                <input
                  type="text"
                  value={assignCourse}
                  onChange={(e) => setAssignCourse(e.target.value)}
                  className="w-full h-11 rounded-xl border border-[#E5E8EB] px-3 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#4E5968] mb-1">과제 제목</label>
                <input
                  type="text"
                  value={assignTitle}
                  onChange={(e) => setAssignTitle(e.target.value)}
                  placeholder="예: 기말 브랜드 캠페인 기획서"
                  required
                  className="w-full h-11 rounded-xl border border-[#E5E8EB] px-3 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#4E5968] mb-1">마감 기한</label>
                <input
                  type="text"
                  value={assignDue}
                  onChange={(e) => setAssignDue(e.target.value)}
                  className="w-full h-11 rounded-xl border border-[#E5E8EB] px-3 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#4E5968] mb-1">안내 사항</label>
                <input
                  type="text"
                  value={assignDesc}
                  onChange={(e) => setAssignDesc(e.target.value)}
                  placeholder="PDF 또는 ZIP 파일로 업로드해 주세요"
                  className="w-full h-11 rounded-xl border border-[#E5E8EB] px-3 text-[14px]"
                />
              </div>
              <button
                type="submit"
                className="w-full h-12 rounded-2xl text-white font-bold text-[15px] mt-1 cursor-pointer"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                학생 과제 목록에 등록하기
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: 첨부 증빙사진 미리보기 */}
      {previewExcuse && (
        <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="w-full bg-white rounded-3xl p-4 animate-sheet-up max-h-[85%] flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-[15px] font-bold text-[#191F28]">{previewExcuse.studentLabel}</div>
                <div className="text-[12px] text-[#6B7684]">{previewExcuse.attachmentName}</div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewExcuse(null)}
                className="w-8 h-8 rounded-full bg-[#F4F6F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#4E5968]" />
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden border border-[#E5E8EB] bg-slate-50 flex-1 overflow-y-auto">
              <img
                src={previewExcuse.attachmentUrl}
                alt={previewExcuse.attachmentName}
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5 mt-3.5">
              <button
                type="button"
                onClick={() => {
                  handleExcuseDecision(previewExcuse.id, 'rejected');
                  setPreviewExcuse(null);
                }}
                className="h-11 rounded-2xl bg-[#F4F6F9] text-[13px] font-bold text-[#4E5968] cursor-pointer"
              >
                반려
              </button>
              <button
                type="button"
                onClick={() => {
                  handleExcuseDecision(previewExcuse.id, 'approved');
                  setPreviewExcuse(null);
                }}
                className="h-11 rounded-2xl text-white text-[13px] font-bold cursor-pointer"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                승인 (출석 인정)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
