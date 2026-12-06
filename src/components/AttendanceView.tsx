import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ImagePlus,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { uploadCampusFile } from '../lib/supabase';
import type { AttendanceRecord } from '../types/univ';

export const AttendanceView: React.FC = () => {
  const { attendanceSummary, attendanceRecords, submitAbsenceExcuse } = useApp();

  const [excuseModalRecord, setExcuseModalRecord] = useState<AttendanceRecord | null>(null);
  const [reasonType, setReasonType] = useState('질병/진료확인서');
  const [reasonNote, setReasonNote] = useState('');
  const [uploadedName, setUploadedName] = useState('');
  const [uploadedUrl, setUploadedUrl] = useState('');

  const cameraInputRef = useRef<HTMLInputElement>(null);

  const unsubmittedAbsences = attendanceRecords.filter((r) => r.status === '결석');

  const handleOpenExcuseSheet = (record: AttendanceRecord) => {
    setExcuseModalRecord(record);
    setReasonType('질병/진료확인서');
    setReasonNote('');
    setUploadedName('');
    setUploadedUrl('');
  };

  const handlePhotoCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const uploaded = await uploadCampusFile(file, 'excuse-docs');
    setUploadedName(uploaded.fileName);
    setUploadedUrl(uploaded.url);
    e.target.value = '';
  };

  const handleExcuseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!excuseModalRecord || !uploadedUrl) return;
    const shortDate = excuseModalRecord.dateLabel.includes('11월 17일')
      ? '11/17'
      : excuseModalRecord.dateLabel.split('(')[0].trim();

    submitAbsenceExcuse({
      attendanceRecordId: excuseModalRecord.id,
      courseName: excuseModalRecord.courseName,
      dateLabel: shortDate,
      reasonType,
      reasonNote: reasonNote.trim() || `${reasonType} 증빙서류 제출합니다.`,
      attachmentName: uploadedName || '증빙서류_사진.jpg',
      attachmentUrl: uploadedUrl,
    });
    setExcuseModalRecord(null);
  };

  return (
    <div className="px-4 pt-4 pb-8 bg-white min-h-full space-y-5 relative">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-[20px] font-bold text-[#191F28]">출결 현황</h1>
        <span className="text-[12px] font-semibold text-[#6B7684] bg-[#F4F6F9] px-3 py-1 rounded-full">
          2026-2학기
        </span>
      </div>

      {/* Attendance Summary Card */}
      <div className="bg-[#F7F8FA] rounded-3xl p-4">
        <div className="flex items-center justify-between pb-3.5 border-b border-[#E5E8EB]">
          <span className="text-[14px] font-semibold text-[#4E5968]">이번 학기 출석률</span>
          <span
            className="text-[26px] font-extrabold tabular-nums leading-none"
            style={{ color: 'var(--brand-accent)' }}
          >
            {attendanceSummary.rate}%
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 pt-3.5">
          <div className="bg-white rounded-2xl py-3 text-center">
            <div className="text-[11.5px] font-semibold text-[#6B7684]">출석</div>
            <div className="text-[20px] font-extrabold text-[#191F28] mt-0.5 tabular-nums">
              {attendanceSummary.present}
            </div>
          </div>
          <div className="bg-white rounded-2xl py-3 text-center">
            <div className="text-[11.5px] font-semibold text-[#6B7684]">지각</div>
            <div className="text-[20px] font-extrabold text-[#B45309] mt-0.5 tabular-nums">
              {attendanceSummary.late}
            </div>
          </div>
          <div className="bg-white rounded-2xl py-3 text-center">
            <div className="text-[11.5px] font-semibold text-[#6B7684]">결석</div>
            <div className="text-[20px] font-extrabold text-[#DC2626] mt-0.5 tabular-nums">
              {attendanceSummary.absent}
            </div>
          </div>
        </div>
      </div>

      {/* Unsubmitted Absence Alert Box */}
      {unsubmittedAbsences.length > 0 ? (
        unsubmittedAbsences.map((record) => (
          <div
            key={record.id}
            className="bg-[#FEF2F2] border border-[#FECACA] rounded-3xl p-4"
          >
            <div className="flex items-start gap-2.5 mb-3.5">
              <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
              <div>
                <div className="text-[12px] font-bold text-[#DC2626]">
                  {record.excusePending ? '사유서 제출 완료 · 교수 승인 대기 중' : '미제출 결석 기록'}
                </div>
                <div className="text-[14.5px] font-bold text-[#191F28] mt-1 leading-snug">
                  {record.dateLabel.split('·')[0].trim()} {record.courseName} ({record.professorName}) - 결석
                </div>
              </div>
            </div>

            {record.excusePending ? (
              <div className="w-full h-11 rounded-2xl bg-white/80 border border-[#FECACA] text-[13px] font-bold text-[#B91C1C] flex items-center justify-center">
                교수님 확인 및 승인 대기 중
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleOpenExcuseSheet(record)}
                className="w-full h-11 rounded-2xl bg-white border border-[#2563EB] text-[14px] font-bold transition-transform active:scale-[0.98] cursor-pointer"
                style={{ color: 'var(--brand-accent)', borderColor: 'var(--brand-accent)' }}
              >
                결석 사유서 제출
              </button>
            )}
          </div>
        ))
      ) : (
        <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-3xl p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <div className="text-[13.5px] font-bold text-emerald-900">
              미제출 결석 기록이 없습니다
            </div>
            <div className="text-[12px] text-emerald-700 mt-0.5">
              승인된 결석은 출석(공결)으로 반영되었습니다.
            </div>
          </div>
        </div>
      )}

      {/* 과목별 출결 기록 */}
      <section>
        <h2 className="text-[16px] font-bold text-[#191F28] mb-3">과목별 출결 기록</h2>
        <div className="space-y-2.5">
          {attendanceRecords.map((item) => {
            const badgeStyle =
              item.status === '출석'
                ? 'bg-[#DCFCE7] text-[#15803D]'
                : item.status === '출석(공결)'
                ? 'bg-[#EFF4FF] text-[#2563EB]'
                : item.status === '지각'
                ? 'bg-[#FFEDD5] text-[#C2410C]'
                : 'bg-[#FEE2E2] text-[#DC2626]';

            return (
              <div
                key={item.id}
                className="bg-[#F7F8FA] rounded-2xl px-4 py-3.5 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-[15px] font-bold text-[#191F28]">{item.courseName}</div>
                  <div className="text-[12px] text-[#6B7684] mt-0.5">{item.dateLabel}</div>
                </div>
                <span className={`text-[12px] font-bold px-3 py-1 rounded-full shrink-0 ${badgeStyle}`}>
                  {item.status}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Sheet: 결석 사유서 제출 & 카메라 증빙서류 촬영/업로드 */}
      {excuseModalRecord && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end justify-center sm:items-center p-0 sm:p-4">
          <div className="w-full max-w-[390px] bg-white rounded-t-3xl sm:rounded-3xl p-5 animate-sheet-up max-h-[88vh] overflow-y-auto">
            <div className="w-10 h-1 bg-[#E5E8EB] rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-[17px] font-bold text-[#191F28]">결석 사유서 제출</h3>
                <p className="text-[12px] text-[#6B7684]">
                  {excuseModalRecord.courseName} · {excuseModalRecord.dateLabel.split('·')[0].trim()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExcuseModalRecord(null)}
                className="w-8 h-8 rounded-full bg-[#F4F6F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#4E5968]" />
              </button>
            </div>

            <form onSubmit={handleExcuseSubmit} className="space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#4E5968] mb-1.5">
                  사유 구분
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['질병/진료확인서', '공결/행사확인서', '기타 사유'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setReasonType(t)}
                      className={`py-2 px-1.5 rounded-xl text-[11.5px] font-bold border cursor-pointer ${
                        reasonType === t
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
                <label className="block text-[12px] font-semibold text-[#4E5968] mb-1.5">
                  상세 사유
                </label>
                <textarea
                  rows={2}
                  value={reasonNote}
                  onChange={(e) => setReasonNote(e.target.value)}
                  placeholder="예: 고열로 인해 인근 병원 외래 진료 후 진료확인서를 첨부합니다."
                  className="w-full rounded-2xl border border-[#E5E8EB] p-3 text-[13.5px] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#4E5968] mb-1.5">
                  증빙서류 촬영 / 사진 첨부 (필수)
                </label>
                <input
                  ref={cameraInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handlePhotoCapture}
                  className="hidden"
                />

                {uploadedUrl ? (
                  <div className="space-y-2">
                    <div className="rounded-2xl overflow-hidden border border-[#DCE7FF] bg-[#F8FAFF] max-h-48 flex items-center justify-center">
                      <img
                        src={uploadedUrl}
                        alt={uploadedName}
                        referrerPolicy="no-referrer"
                        className="max-h-48 w-auto object-contain"
                      />
                    </div>
                    <div className="flex items-center justify-between text-[12px] text-[#4E5968]">
                      <span className="truncate font-medium">{uploadedName}</span>
                      <button
                        type="button"
                        onClick={() => cameraInputRef.current?.click()}
                        className="font-bold text-[#2563EB] shrink-0 ml-2 cursor-pointer"
                      >
                        다시 촬영/선택
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="w-full h-28 rounded-2xl border-2 border-dashed border-[#BFDBFE] bg-[#F8FAFF] hover:bg-[#EFF4FF] flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-[#2563EB]">
                      <Camera className="w-5 h-5" />
                      <ImagePlus className="w-5 h-5" />
                    </div>
                    <span className="text-[13px] font-bold text-[#191F28]">
                      카메라 촬영 또는 갤러리에서 업로드
                    </span>
                    <span className="text-[11px] text-[#6B7684]">
                      진료확인서·공결확인서 사진 즉시 미리보기 지원
                    </span>
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={!uploadedUrl}
                className="w-full h-12 rounded-2xl text-white font-bold text-[15px] disabled:opacity-40 cursor-pointer"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                교수님께 결석 사유서 제출하기
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
