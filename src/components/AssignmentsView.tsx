import React, { useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  FileText,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { uploadCampusFile } from '../lib/supabase';

export const AssignmentsView: React.FC = () => {
  const { assignments, attachAssignmentFile, submitAssignment, showToast } = useApp();
  const [activeFilter, setActiveFilter] = useState<'pending' | 'submitted'>('pending');
  const [targetAssignId, setTargetAssignId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const pendingList = assignments.filter((a) => a.status === 'pending');
  const submittedList = assignments.filter((a) => a.status === 'submitted');

  const triggerFilePicker = (assignmentId: string) => {
    setTargetAssignId(assignmentId);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !targetAssignId) return;
    const uploaded = await uploadCampusFile(file, 'assignments');
    attachAssignmentFile(
      targetAssignId,
      uploaded.fileName,
      uploaded.sizeLabel,
      file.type.startsWith('image/') ? uploaded.url : undefined
    );
    showToast(`${uploaded.fileName} 파일이 첨부되었습니다.`);
    e.target.value = '';
  };

  const handleSubmitClick = (assignmentId: string, hasFile: boolean) => {
    if (!hasFile) {
      triggerFilePicker(assignmentId);
      return;
    }
    submitAssignment(assignmentId);
    setActiveFilter('submitted');
  };

  return (
    <div className="px-4 pt-4 pb-8 bg-white min-h-full">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.zip,image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Top Header */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-[20px] font-bold text-[#191F28]">과제 관리</h1>
        <span className="text-[12px] font-semibold text-[#6B7684] bg-[#F4F6F9] px-3 py-1 rounded-full">
          2026-2학기
        </span>
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-2 mb-4">
        <button
          type="button"
          onClick={() => setActiveFilter('pending')}
          className={`px-4 py-2 rounded-full text-[13px] font-bold transition-colors cursor-pointer tabular-nums ${
            activeFilter === 'pending'
              ? 'text-white'
              : 'bg-[#F4F6F9] text-[#4E5968] hover:bg-[#ECEFF4]'
          }`}
          style={activeFilter === 'pending' ? { backgroundColor: 'var(--brand-accent)' } : undefined}
        >
          제출 예정 ({pendingList.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter('submitted')}
          className={`px-4 py-2 rounded-full text-[13px] font-bold transition-colors cursor-pointer tabular-nums ${
            activeFilter === 'submitted'
              ? 'text-white'
              : 'bg-[#F4F6F9] text-[#4E5968] hover:bg-[#ECEFF4]'
          }`}
          style={activeFilter === 'submitted' ? { backgroundColor: 'var(--brand-accent)' } : undefined}
        >
          제출 완료 ({submittedList.length})
        </button>
      </div>

      {/* Pending Tab */}
      {activeFilter === 'pending' && (
        <div className="space-y-3.5">
          {pendingList.length === 0 ? (
            <div className="bg-[#F4F6F9] rounded-3xl p-8 text-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
              <p className="text-[15px] font-bold text-[#191F28]">남은 과제가 없습니다</p>
              <p className="text-[12.5px] text-[#6B7684] mt-1">
                모든 예정 과제를 기한 내에 제출했습니다.
              </p>
            </div>
          ) : (
            pendingList.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#BFDBFE] rounded-3xl p-4 shadow-[0_2px_10px_rgba(37,99,235,0.04)]"
              >
                <span
                  className="inline-block bg-[#EFF4FF] text-[12px] font-semibold px-3 py-1 rounded-full mb-2.5"
                  style={{ color: 'var(--brand-accent)' }}
                >
                  {item.courseName} · {item.professorName}
                </span>

                <h2 className="text-[18px] font-bold text-[#191F28] mb-2">{item.title}</h2>

                <div className="inline-flex items-center gap-1.5 bg-[#FEF2F2] text-[#DC2626] text-[12px] font-semibold px-3 py-1 rounded-full mb-4">
                  <Clock className="w-3.5 h-3.5" />
                  <span className="tabular-nums">{item.dueLabel}</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleSubmitClick(item.id, Boolean(item.attachedFileName))}
                  className="w-full h-12 rounded-2xl text-white font-bold text-[15px] transition-transform active:scale-[0.98] mb-3.5 cursor-pointer"
                  style={{ backgroundColor: 'var(--brand-accent)' }}
                >
                  {item.attachedFileName ? '과제 파일 제출하기' : '파일 선택 후 과제 제출'}
                </button>

                {/* 파일 첨부 미리보기 박스 */}
                <div
                  onClick={() => triggerFilePicker(item.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && triggerFilePicker(item.id)}
                  className="bg-[#F7F8FA] hover:bg-[#F0F3F8] rounded-2xl p-3.5 cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[12.5px] font-semibold text-[#4E5968]">
                      파일 첨부 미리보기
                    </span>
                    <span
                      className="text-[12px] font-semibold inline-flex items-center gap-1"
                      style={{ color: 'var(--brand-accent)' }}
                    >
                      <Camera className="w-3.5 h-3.5" />
                      PDF·ZIP·사진 지원
                    </span>
                  </div>

                  {item.attachedFileName ? (
                    <div className="bg-white border border-dashed border-[#93C5FD] rounded-2xl p-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {item.attachedFilePreview ? (
                          <img
                            src={item.attachedFilePreview}
                            alt={item.attachedFileName}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-xl object-cover shrink-0 border border-[#E5E8EB]"
                          />
                        ) : (
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                            style={{ backgroundColor: 'var(--brand-accent)' }}
                          >
                            <FileText className="w-5 h-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-[13px] font-bold text-[#191F28] truncate">
                            {item.attachedFileName}
                          </div>
                          <div className="text-[11.5px] text-[#6B7684] tabular-nums">
                            {item.attachedFileSize || '1.0 MB'} · 업로드 준비됨 (눌러서 변경)
                          </div>
                        </div>
                      </div>
                      <CheckCircle2
                        className="w-5 h-5 shrink-0"
                        style={{ color: 'var(--brand-accent)' }}
                      />
                    </div>
                  ) : (
                    <div className="bg-white border border-dashed border-[#CBD5E1] rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-1">
                      <Upload className="w-5 h-5 text-[#6B7684]" />
                      <span className="text-[12.5px] font-semibold text-[#4E5968]">
                        눌러서 파일 첨부 또는 카메라 촬영
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {/* Recent Submitted Summary Card matching student 4.png */}
          {submittedList.length > 0 && (
            <div className="bg-[#F7F8FA] rounded-3xl p-4 mt-2">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[12px] font-medium text-[#6B7684]">
                  {submittedList[0].courseName} · {submittedList[0].professorName}
                </span>
                <span className="text-[11px] font-semibold text-[#6B7684] bg-[#ECEFF4] px-2.5 py-0.5 rounded-full tabular-nums">
                  {submittedList[0].submittedDateLabel || '제출 완료'}
                </span>
              </div>
              <div className="text-[15.5px] font-bold text-[#191F28]">
                {submittedList[0].title}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Submitted Tab */}
      {activeFilter === 'submitted' && (
        <div className="space-y-3">
          {submittedList.map((item) => (
            <div key={item.id} className="bg-[#F7F8FA] rounded-3xl p-4">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[12px] font-semibold text-[#4E5968]">
                  {item.courseName} · {item.professorName}
                </span>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full tabular-nums">
                  {item.submittedDateLabel || '제출 완료'}
                </span>
              </div>
              <div className="text-[15.5px] font-bold text-[#191F28]">{item.title}</div>
              {item.attachedFileName && (
                <div className="mt-2.5 bg-white rounded-xl px-3 py-2 flex items-center justify-between border border-[#ECEFF4]">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-[#2563EB] shrink-0" />
                    <span className="text-[12.5px] font-medium text-[#333D4B] truncate">
                      {item.attachedFileName}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#8B95A1] shrink-0 tabular-nums">
                    {item.attachedFileSize}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
