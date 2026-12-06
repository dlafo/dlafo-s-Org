import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  Search,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEPARTMENTS, parseAdmissionYear, UNIVERSITIES } from '../data/initialData';
import type { UserRole } from '../types/univ';

export const OnboardingScreen: React.FC = () => {
  const { completeOnboarding, enterPreviewMode } = useApp();
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [university, setUniversity] = useState('인하공전');
  const [department, setDepartment] = useState('디지털마케팅공학과');
  const [email, setEmail] = useState('20260412@itc.ac.kr');

  const handleRoleSwitch = (role: UserRole) => {
    setSelectedRole(role);
    if (role === 'professor' && email === '20260412@itc.ac.kr') {
      setEmail('yoon@itc.ac.kr');
    } else if (role === 'student' && email === 'yoon@itc.ac.kr') {
      setEmail('20260412@itc.ac.kr');
    }
  };

  const parsedAdmissionYear = useMemo(() => parseAdmissionYear(email), [email]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    completeOnboarding({
      role: selectedRole,
      university,
      department,
      email: email.trim() || (selectedRole === 'student' ? '20260412@itc.ac.kr' : 'yoon@itc.ac.kr'),
    });
  };

  return (
    <div className="flex flex-col min-h-full bg-white px-5 pt-7 pb-6 justify-between">
      <div>
        {/* Brand Logo & Title */}
        <div className="flex flex-col items-center text-center mb-6">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3.5 border border-[#DCE7FF]"
            style={{ backgroundColor: '#EFF4FF' }}
          >
            <GraduationCap className="w-7 h-7" style={{ color: 'var(--brand-accent)' }} />
          </div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#191F28] leading-snug">
            마이 유니브<span className="font-extrabold">(My Univ.)</span>
          </h1>
          <p className="text-[13px] text-[#6B7684] mt-1">
            우리 학교의 모든 학사소통을 하나로
          </p>
        </div>

        {/* Role Selection Cards */}
        <div className="space-y-2.5 mb-5">
          <button
            type="button"
            onClick={() => handleRoleSwitch('student')}
            className={`w-full text-left rounded-2xl p-4 flex items-center gap-3.5 transition-all active:scale-[0.99] ${
              selectedRole === 'student'
                ? 'bg-[#F8FAFF] border-2 border-[var(--brand-accent)] shadow-sm'
                : 'bg-[#F4F6F9] border-2 border-transparent hover:bg-[#EDF1F6]'
            }`}
          >
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: selectedRole === 'student' ? 'var(--brand-accent)' : '#FFFFFF',
                color: selectedRole === 'student' ? '#FFFFFF' : '#1E3A8A',
              }}
            >
              <BadgeCheck className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[15px] font-bold text-[#191F28] leading-tight">
                재학생 인증하고 시작하기
              </div>
              <div className="text-[12px] text-[#6B7684] mt-1 leading-snug">
                시간표·시험일정, 학과 단톡방, 과제 제출, 출결 관리
              </div>
            </div>
            <ChevronRight
              className="w-4 h-4 shrink-0"
              style={{ color: selectedRole === 'student' ? 'var(--brand-accent)' : '#8B95A1' }}
            />
          </button>

          <button
            type="button"
            onClick={() => handleRoleSwitch('professor')}
            className={`w-full text-left rounded-2xl p-4 flex items-center gap-3.5 transition-all active:scale-[0.99] ${
              selectedRole === 'professor'
                ? 'bg-[#F8FAFF] border-2 border-[#1E3A8A] shadow-sm'
                : 'bg-[#F4F6F9] border-2 border-transparent hover:bg-[#EDF1F6]'
            }`}
          >
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                selectedRole === 'professor'
                  ? 'bg-[#1E3A8A] text-white'
                  : 'bg-white text-[#1E3A8A] border border-[#E5E8EB]'
              }`}
            >
              <UserCheck className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[15px] font-bold text-[#191F28] leading-tight">
                교수자 인증하고 시작하기
              </div>
              <div className="text-[12px] text-[#6B7684] mt-1 leading-snug">
                휴강·시험 공지, 출결 체크, 사유서 승인, 과제 관리
              </div>
            </div>
            <ChevronRight
              className={`w-4 h-4 shrink-0 ${
                selectedRole === 'professor' ? 'text-[#1E3A8A]' : 'text-[#8B95A1]'
              }`}
            />
          </button>
        </div>

        {/* Auth Form Box */}
        <form onSubmit={handleSubmit} className="bg-[#F4F6F9] rounded-3xl p-4 space-y-3">
          <div>
            <label className="block text-[12px] font-semibold text-[#4E5968] mb-1.5">
              소속 대학교
            </label>
            <div className="relative flex items-center bg-white rounded-2xl border border-[#E5E8EB] px-3.5 h-11">
              <Search className="w-4 h-4 mr-2 shrink-0" style={{ color: 'var(--brand-accent)' }} />
              <select
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                aria-label="소속 대학교 선택"
                className="w-full bg-transparent text-[14px] font-medium text-[#191F28] appearance-none focus:outline-none pr-6"
              >
                {UNIVERSITIES.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#6B7684] pointer-events-none absolute right-3.5" />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#4E5968] mb-1.5">
              소속 학과
            </label>
            <div className="relative flex items-center bg-white rounded-2xl border border-[#E5E8EB] px-3.5 h-11">
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                aria-label="소속 학과 선택"
                className="w-full bg-transparent text-[14px] font-medium text-[#191F28] appearance-none focus:outline-none pr-6"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#6B7684] pointer-events-none absolute right-3.5" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[12px] font-semibold text-[#4E5968]">
                학교 이메일 / 포털 ID
              </label>
              {selectedRole === 'student' && (
                <span className="text-[11px] font-semibold text-[#2563EB]">
                  {parsedAdmissionYear} · 자동 단톡방 배정
                </span>
              )}
            </div>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={selectedRole === 'student' ? '20260412@itc.ac.kr' : 'yoon@itc.ac.kr'}
              className="w-full bg-white rounded-2xl border border-[#E5E8EB] px-3.5 h-11 text-[14px] text-[#191F28] font-medium focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <button
            type="submit"
            className="w-full h-12 rounded-2xl text-white font-bold text-[15px] transition-transform active:scale-[0.98] mt-1 cursor-pointer"
            style={{
              backgroundColor: selectedRole === 'professor' ? '#1E3A8A' : 'var(--brand-accent)',
            }}
          >
            인증 완료하고 입장하기
          </button>
        </form>
      </div>

      {/* Bottom Preview Skip Footer */}
      <div className="pt-5 mt-5 border-t border-[#F0F2F5] flex items-center justify-center gap-2 text-[12px] text-[#6B7684]">
        <span>인증 건너뛰기:</span>
        <button
          type="button"
          onClick={() => enterPreviewMode('student')}
          className="font-semibold text-[#4E5968] hover:text-[#2563EB] transition-colors cursor-pointer whitespace-nowrap"
        >
          학생 화면 미리보기
        </button>
        <span className="text-[#D1D6DB]">|</span>
        <button
          type="button"
          onClick={() => enterPreviewMode('professor')}
          className="font-semibold text-[#4E5968] hover:text-[#1E3A8A] transition-colors cursor-pointer whitespace-nowrap"
        >
          교수 화면 미리보기
        </button>
      </div>
    </div>
  );
};
