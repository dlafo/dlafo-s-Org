import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Calculator,
  Check,
  ChevronLeft,
  ImagePlus,
  Menu,
  MessageCircle,
  Search,
  Send,
  SquarePen,
  UserPlus,
  Utensils,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { uploadCampusFile } from '../lib/supabase';
import type { ChatRoom, FriendItem } from '../types/univ';

type ChatSegment = 'all' | 'official' | 'group' | 'friends';

export const ChatView: React.FC = () => {
  const {
    studentProfile,
    chatRooms,
    messages,
    friends,
    activeChatRoomId,
    setActiveChatRoomId,
    openSettlementSheetOnEnter,
    setOpenSettlementSheetOnEnter,
    sendMessage,
    sendSettlementRequest,
    toggleSettlementPaid,
    openOrCreateFriendChat,
    addFriend,
    createGroupChatRoom,
  } = useApp();

  const [segment, setSegment] = useState<ChatSegment>('all');
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewRoomModal, setShowNewRoomModal] = useState(false);
  const [showAddFriendModal, setShowAddFriendModal] = useState(false);

  // New group chat state
  const [newRoomTitle, setNewRoomTitle] = useState('');
  const [selectedFriendsForRoom, setSelectedFriendsForRoom] = useState<string[]>(['허은채', '김유빈']);

  // New friend form state
  const [newFriendName, setNewFriendName] = useState('');
  const [newFriendYear, setNewFriendYear] = useState('26학번');
  const [newFriendDept, setNewFriendDept] = useState('디지털마케팅공학과');
  const [newFriendMsg, setNewFriendMsg] = useState('');

  // Active Chat Room State
  const [messageInput, setMessageInput] = useState('');
  const [showSplitSheet, setShowSplitSheet] = useState(false);
  const [splitAmountStr, setSplitAmountStr] = useState('128000');
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([
    '이미래 (나)',
    '허은채',
    '김유빈',
    '윤서현',
  ]);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeRoom: ChatRoom | undefined = useMemo(
    () => chatRooms.find((r) => r.id === activeChatRoomId),
    [chatRooms, activeChatRoomId]
  );

  // Sync split sheet participants when entering a room
  useEffect(() => {
    if (activeRoom) {
      setSelectedParticipants(
        activeRoom.participants.length > 0
          ? activeRoom.participants
          : [`${studentProfile.name} (나)`, '허은채', '김유빈', '윤서현']
      );
      if (openSettlementSheetOnEnter) {
        setShowSplitSheet(true);
        setOpenSettlementSheetOnEnter(false);
      }
    }
  }, [activeRoom, openSettlementSheetOnEnter, setOpenSettlementSheetOnEnter, studentProfile.name]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeRoom?.id, messages]);

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return chatRooms.filter((room) => {
      if (segment === 'official' && room.category !== 'official') return false;
      if (segment === 'group' && room.category === 'official') return false;
      if (!q) return true;
      return (
        room.title.toLowerCase().includes(q) ||
        room.lastMessage.toLowerCase().includes(q)
      );
    });
  }, [chatRooms, segment, searchQuery]);

  const filteredFriends = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return friends;
    return friends.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.department.toLowerCase().includes(q) ||
        f.statusMessage.toLowerCase().includes(q)
    );
  }, [friends, searchQuery]);

  const parsedTotalAmount = useMemo(() => {
    const num = Number(splitAmountStr.replace(/[^0-9]/g, ''));
    return Number.isFinite(num) ? num : 0;
  }, [splitAmountStr]);

  const perPersonAmount = useMemo(() => {
    if (selectedParticipants.length === 0 || parsedTotalAmount <= 0) return 0;
    return Math.round(parsedTotalAmount / selectedParticipants.length);
  }, [parsedTotalAmount, selectedParticipants.length]);

  const handleToggleParticipant = (name: string) => {
    setSelectedParticipants((prev) =>
      prev.includes(name) ? prev.filter((p) => p !== name) : [...prev, name]
    );
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom || !messageInput.trim()) return;
    sendMessage(activeRoom.id, messageInput);
    setMessageInput('');
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeRoom) return;
    const uploaded = await uploadCampusFile(file, 'chat-photos');
    sendMessage(activeRoom.id, '', uploaded.url);
    e.target.value = '';
  };

  const handleSendSettlement = () => {
    if (!activeRoom || selectedParticipants.length === 0 || parsedTotalAmount <= 0) return;
    sendSettlementRequest(activeRoom.id, parsedTotalAmount, selectedParticipants);
    setShowSplitSheet(false);
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomTitle.trim()) return;
    createGroupChatRoom(newRoomTitle, selectedFriendsForRoom);
    setNewRoomTitle('');
    setShowNewRoomModal(false);
  };

  const handleAddFriendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFriendName.trim()) return;
    addFriend(newFriendName, newFriendYear, newFriendDept, newFriendMsg);
    setNewFriendName('');
    setNewFriendMsg('');
    setShowAddFriendModal(false);
  };

  // ==================== CHAT ROOM DETAIL VIEW (student 3-2.png) ====================
  if (activeRoom) {
    const roomMsgs = messages[activeRoom.id] || [];
    const availableParticipants =
      activeRoom.participants.length > 0
        ? activeRoom.participants
        : ['이미래 (나)', '허은채', '김유빈', '윤서현'];

    return (
      <div className="flex flex-col h-full bg-[#F7F8FA] relative">
        {/* Room Header */}
        <div className="bg-white px-3.5 h-14 flex items-center justify-between border-b border-[#F0F2F5] shrink-0 z-10">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                setActiveChatRoomId(null);
                setShowSplitSheet(false);
              }}
              aria-label="뒤로가기"
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#F4F6F9] cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-5 h-5 text-[#191F28]" />
            </button>
            <div className="min-w-0">
              <div className="text-[15px] font-bold text-[#191F28] truncate">
                {activeRoom.title}{' '}
                <span className="font-semibold text-[#6B7684] tabular-nums">
                  · {activeRoom.memberCount}명
                </span>
              </div>
              {activeRoom.isPinnedOfficial && (
                <div className="text-[11px] font-semibold text-[#2563EB]">
                  공식 학과방 · 자동 입장됨
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowSplitSheet(true)}
            aria-label="1/N 정산 및 메뉴 열기"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#F4F6F9] cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5 text-[#191F28]" />
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-3">
          {roomMsgs.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'}`}
            >
              {!msg.isMe && (
                <span className="text-[11.5px] font-medium text-[#6B7684] mb-1 ml-1">
                  {msg.senderName}
                </span>
              )}

              {msg.settlement ? (
                <div className="w-[82%] bg-white border border-[#DCE7FF] rounded-2xl p-3.5 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white"
                      style={{ backgroundColor: 'var(--brand-accent)' }}
                    >
                      <Calculator className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[13px] font-bold text-[#191F28]">1/N 정산 요청</div>
                      <div className="text-[11px] text-[#6B7684] tabular-nums">
                        총 {msg.settlement.totalAmount.toLocaleString()}원 · 1인당{' '}
                        <strong className="text-[#2563EB]">
                          {msg.settlement.perPersonAmount.toLocaleString()}원
                        </strong>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1.5 pt-2 border-t border-[#F0F2F5]">
                    {msg.settlement.participants.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() =>
                          toggleSettlementPaid(
                            activeRoom.id,
                            msg.id,
                            msg.settlement!.id,
                            p.name
                          )
                        }
                        className="w-full flex items-center justify-between py-1 px-2 rounded-lg hover:bg-[#F8FAFC] cursor-pointer text-left"
                      >
                        <span className="text-[12.5px] font-medium text-[#333D4B]">{p.name}</span>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            p.paid
                              ? 'bg-[#EFF4FF] text-[#2563EB]'
                              : 'bg-[#F4F6F9] text-[#8B95A1]'
                          }`}
                        >
                          <Check className="w-3 h-3" />
                          {p.paid ? '송금 완료' : '미송금 (눌러서 확인)'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-end gap-1.5 max-w-[82%]">
                  {msg.isMe && (
                    <span className="text-[10px] text-[#8B95A1] pb-0.5 shrink-0">
                      {msg.timestamp}
                    </span>
                  )}
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-snug ${
                      msg.isMe
                        ? 'text-white rounded-br-sm'
                        : 'bg-white text-[#191F28] border border-[#EEF1F5] rounded-bl-sm'
                    }`}
                    style={msg.isMe ? { backgroundColor: 'var(--brand-accent)' } : undefined}
                  >
                    {msg.imageUrl && (
                      <img
                        src={msg.imageUrl}
                        alt="첨부 이미지"
                        referrerPolicy="no-referrer"
                        className="rounded-xl mb-1.5 max-h-48 w-auto object-cover"
                      />
                    )}
                    {msg.text && <span>{msg.text}</span>}
                  </div>
                  {!msg.isMe && (
                    <span className="text-[10px] text-[#8B95A1] pb-0.5 shrink-0">
                      {msg.timestamp}
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input Bar */}
        <form
          onSubmit={handleSendText}
          className="bg-white border-t border-[#F0F2F5] px-3 py-2.5 flex items-center gap-2 shrink-0"
        >
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            title="사진 첨부"
            className="w-9 h-9 rounded-full bg-[#F4F6F9] flex items-center justify-center text-[#4E5968] hover:bg-[#E8ECF2] cursor-pointer shrink-0"
          >
            <ImagePlus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowSplitSheet(true)}
            className="px-2.5 h-9 rounded-full bg-[#EFF4FF] text-[11.5px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
            style={{ color: 'var(--brand-accent)' }}
          >
            <Calculator className="w-3.5 h-3.5" />
            1/N
          </button>
          <input
            type="text"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder="메시지를 입력하세요"
            className="flex-1 h-9 bg-[#F4F6F9] rounded-full px-3.5 text-[13.5px] text-[#191F28] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!messageInput.trim()}
            aria-label="전송"
            className="w-9 h-9 rounded-full text-white flex items-center justify-center disabled:opacity-40 cursor-pointer shrink-0"
            style={{ backgroundColor: 'var(--brand-accent)' }}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        {/* Bottom Sheet: 1/N 정산하기 (student 3-2.png) */}
        {showSplitSheet && (
          <div className="absolute inset-0 z-40 bg-black/35 backdrop-blur-[1px] flex items-end">
            <div className="w-full bg-white rounded-t-3xl px-5 pt-3 pb-6 animate-sheet-up shadow-2xl">
              <div className="w-10 h-1 bg-[#E5E8EB] rounded-full mx-auto mb-3.5" />

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded-md flex items-center justify-center text-white"
                    style={{ backgroundColor: 'var(--brand-accent)' }}
                  >
                    <Calculator className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="text-[17px] font-bold text-[#191F28]">1/N 정산하기</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSplitSheet(false)}
                  className="w-8 h-8 rounded-full bg-[#F4F6F9] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4 text-[#4E5968]" />
                </button>
              </div>

              {/* 총 결제 금액 */}
              <div className="mb-4">
                <label className="block text-[12px] font-semibold text-[#6B7684] mb-1.5">
                  총 결제 금액
                </label>
                <div className="bg-[#F4F6F9] rounded-2xl px-4 h-14 flex items-center justify-between">
                  <div className="flex items-center flex-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={parsedTotalAmount > 0 ? parsedTotalAmount.toLocaleString() : ''}
                      onChange={(e) => setSplitAmountStr(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="0"
                      className="w-full bg-transparent text-[22px] font-extrabold text-[#191F28] tabular-nums focus:outline-none"
                    />
                    <span className="text-[18px] font-bold text-[#191F28] ml-1 shrink-0">원</span>
                  </div>
                  <span className="text-[12px] font-semibold text-[#6B7684] ml-2">KRW</span>
                </div>
              </div>

              {/* 정산 참여자 선택 */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[12px] font-semibold text-[#6B7684]">정산 참여자 선택</span>
                  <span
                    className="text-[12px] font-bold tabular-nums"
                    style={{ color: 'var(--brand-accent)' }}
                  >
                    {selectedParticipants.length}명 선택됨
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {availableParticipants.map((name) => {
                    const checked = selectedParticipants.includes(name);
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => handleToggleParticipant(name)}
                        className={`h-11 rounded-2xl px-3.5 flex items-center justify-between border transition-colors cursor-pointer ${
                          checked
                            ? 'bg-[#F8FAFF] border-[#C7D7FE]'
                            : 'bg-[#F4F6F9] border-transparent'
                        }`}
                      >
                        <span className="text-[13.5px] font-semibold text-[#191F28] truncate">
                          {name}
                        </span>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                            checked ? 'text-white' : 'bg-[#D1D6DB] text-white'
                          }`}
                          style={checked ? { backgroundColor: 'var(--brand-accent)' } : undefined}
                        >
                          <Check className="w-3 h-3" strokeWidth={3} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 1인당 정산 금액 */}
              <div className="bg-[#F4F6F9] rounded-2xl px-4 h-12 flex items-center justify-between mb-4">
                <span className="text-[13px] font-semibold text-[#4E5968] tabular-nums">
                  1인당 정산 금액 ({selectedParticipants.length}명)
                </span>
                <span
                  className="text-[16px] font-extrabold tabular-nums"
                  style={{ color: 'var(--brand-accent)' }}
                >
                  1인당 {perPersonAmount.toLocaleString()}원
                </span>
              </div>

              <button
                type="button"
                onClick={handleSendSettlement}
                disabled={selectedParticipants.length === 0 || parsedTotalAmount <= 0}
                className="w-full h-12 rounded-2xl text-white font-bold text-[15px] disabled:opacity-40 transition-transform active:scale-[0.98] cursor-pointer"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                채팅방에 정산 요청 보내기
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== CHAT LIST & FRIENDS TAB VIEW ====================
  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Top Header */}
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <h1 className="text-[20px] font-bold text-[#191F28]">채팅</h1>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowSearch((v) => !v)}
            aria-label="채팅방/친구 검색"
            className="w-9 h-9 rounded-full bg-[#F4F6F9] flex items-center justify-center text-[#191F28] hover:bg-[#E8ECF2] cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowNewRoomModal(true)}
            aria-label="새 채팅 만들기"
            className="w-9 h-9 rounded-full bg-[#F4F6F9] flex items-center justify-center text-[#191F28] hover:bg-[#E8ECF2] cursor-pointer"
          >
            <SquarePen className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {showSearch && (
        <div className="px-4 pb-2">
          <div className="bg-[#F4F6F9] rounded-xl px-3 h-9 flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-[#8B95A1]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="채팅방, 학과, 친구 이름 검색"
              className="flex-1 bg-transparent text-[13px] text-[#191F28] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[#8B95A1] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* 4 Segment Tabs */}
      <div className="px-4 pb-2.5">
        <div className="grid grid-cols-4 bg-[#F4F6F9] p-1 rounded-xl gap-1">
          {[
            { key: 'all' as const, label: '전체' },
            { key: 'official' as const, label: '학과 단톡방' },
            { key: 'group' as const, label: '친구/모임' },
            { key: 'friends' as const, label: '친구 목록' },
          ].map((tab) => {
            const active = segment === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSegment(tab.key)}
                className={`py-1.5 rounded-lg text-[11.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-white text-[#191F28] shadow-xs font-bold'
                    : 'text-[#6B7684] hover:text-[#191F28]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* List Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-6">
        {segment === 'friends' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between pt-1">
              <span className="text-[13px] font-bold text-[#4E5968] tabular-nums">
                내 친구 {filteredFriends.length}명
              </span>
              <button
                type="button"
                onClick={() => setShowAddFriendModal(true)}
                className="inline-flex items-center gap-1 text-[12px] font-semibold px-2.5 py-1 rounded-full bg-[#EFF4FF] cursor-pointer"
                style={{ color: 'var(--brand-accent)' }}
              >
                <UserPlus className="w-3.5 h-3.5" />
                친구 추가
              </button>
            </div>

            {filteredFriends.map((friend: FriendItem) => (
              <div
                key={friend.id}
                onClick={() => openOrCreateFriendChat(friend)}
                className="bg-[#F7F8FA] hover:bg-[#EFF2F7] rounded-2xl p-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-[14px] text-[#191F28] shrink-0 relative"
                    style={{ backgroundColor: friend.avatarColor }}
                  >
                    {friend.name.slice(0, 1)}
                    {friend.isFreeNow && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#059669] border-2 border-white" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[14px] font-bold text-[#191F28]">{friend.name}</span>
                      <span className="text-[11px] text-[#6B7684]">
                        {friend.admissionYear}·{friend.department}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span
                        className={`text-[10.5px] font-semibold px-1.5 py-0.5 rounded ${
                          friend.isFreeNow
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-[#E9ECF2] text-[#4E5968]'
                        }`}
                      >
                        {friend.statusLabel}
                      </span>
                      <span className="text-[12px] text-[#6B7684] truncate">
                        {friend.statusMessage}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => openOrCreateFriendChat(friend)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#E5E8EB] text-[11px] font-semibold text-[#191F28] hover:border-[#2563EB] flex items-center gap-1 cursor-pointer"
                  >
                    <MessageCircle className="w-3 h-3" />
                    1:1 채팅
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openOrCreateFriendChat(friend, `${friend.name}아 오늘 공강 때 밥약 어때?`)
                    }
                    className="px-2.5 py-1 rounded-lg bg-[#EFF4FF] text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                    style={{ color: 'var(--brand-accent)' }}
                  >
                    <Utensils className="w-3 h-3" />
                    밥약 제안
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredRooms.map((room) => {
              if (room.isPinnedOfficial) {
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setActiveChatRoomId(room.id)}
                    className="w-full text-left bg-[#EFF4FF] border border-[#DCE7FF] rounded-2xl p-3.5 mb-2 transition-transform active:scale-[0.99] cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className="inline-flex items-center gap-1 text-[10.5px] font-bold text-white px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: 'var(--brand-accent)' }}
                      >
                        <BadgeCheck className="w-3 h-3" />
                        공식 학과방 · 자동 입장됨
                      </span>
                      <span className="text-[11px] text-[#6B7684]">{room.lastTime}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[14.5px] font-bold text-[#191F28] truncate">
                          {room.title}{' '}
                          <span className="text-[12px] font-medium text-[#6B7684] tabular-nums">
                            {room.memberCount}
                          </span>
                        </div>
                        <p className="text-[12.5px] text-[#4E5968] truncate mt-0.5">
                          {room.lastMessage}
                        </p>
                      </div>
                      {room.unreadCount > 0 && (
                        <span
                          className="min-w-[20px] h-5 px-1.5 rounded-full text-white text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums"
                          style={{ backgroundColor: 'var(--brand-accent)' }}
                        >
                          {room.unreadCount}
                        </span>
                      )}
                    </div>
                  </button>
                );
              }

              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => setActiveChatRoomId(room.id)}
                  className="w-full text-left py-2.5 px-1.5 rounded-2xl hover:bg-[#F7F8FA] flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-white text-[13px] font-bold shrink-0"
                    style={{ backgroundColor: room.avatarBg }}
                  >
                    {room.avatarText}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[14.5px] font-bold text-[#191F28] truncate">
                          {room.title}
                        </span>
                        {room.memberCount > 2 && (
                          <span className="text-[12px] font-semibold text-[#8B95A1] tabular-nums">
                            {room.memberCount}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#8B95A1] shrink-0">{room.lastTime}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <p className="text-[12.5px] text-[#6B7684] truncate">{room.lastMessage}</p>
                      {room.unreadCount > 0 && (
                        <span className="min-w-[18px] h-[18px] px-1.5 rounded-full bg-[#EF4444] text-white text-[10.5px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                          {room.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: 새 모임/채팅 만들기 */}
      {showNewRoomModal && (
        <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end">
          <div className="w-full bg-white rounded-t-3xl p-5 animate-sheet-up">
            <div className="w-10 h-1 bg-[#E5E8EB] rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[17px] font-bold text-[#191F28]">새 모임 채팅 만들기</h3>
              <button
                type="button"
                onClick={() => setShowNewRoomModal(false)}
                className="w-8 h-8 rounded-full bg-[#F4F6F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#4E5968]" />
              </button>
            </div>
            <form onSubmit={handleCreateGroup} className="space-y-3.5">
              <div>
                <label className="block text-[12px] font-semibold text-[#4E5968] mb-1">
                  채팅방 이름
                </label>
                <input
                  type="text"
                  value={newRoomTitle}
                  onChange={(e) => setNewRoomTitle(e.target.value)}
                  placeholder="예: 중간고사 야식 번개 모임"
                  required
                  className="w-full h-11 rounded-xl border border-[#E5E8EB] px-3 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#4E5968] mb-1.5">
                  초대할 친구 선택
                </label>
                <div className="flex flex-wrap gap-2">
                  {friends.map((f) => {
                    const selected = selectedFriendsForRoom.includes(f.name);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() =>
                          setSelectedFriendsForRoom((prev) =>
                            prev.includes(f.name)
                              ? prev.filter((x) => x !== f.name)
                              : [...prev, f.name]
                          )
                        }
                        className={`px-3 py-1.5 rounded-full text-[12px] font-semibold border cursor-pointer ${
                          selected
                            ? 'bg-[#2563EB] text-white border-[#2563EB]'
                            : 'bg-[#F4F6F9] text-[#4E5968] border-transparent'
                        }`}
                      >
                        {f.name}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                type="submit"
                className="w-full h-12 rounded-2xl text-white font-bold text-[15px] cursor-pointer"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                채팅방 개설하기
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: 친구 추가 */}
      {showAddFriendModal && (
        <div className="absolute inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end">
          <div className="w-full bg-white rounded-t-3xl p-5 animate-sheet-up">
            <div className="w-10 h-1 bg-[#E5E8EB] rounded-full mx-auto mb-4" />
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[17px] font-bold text-[#191F28]">친구 추가하기</h3>
              <button
                type="button"
                onClick={() => setShowAddFriendModal(false)}
                className="w-8 h-8 rounded-full bg-[#F4F6F9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-[#4E5968]" />
              </button>
            </div>
            <form onSubmit={handleAddFriendSubmit} className="space-y-3">
              <input
                type="text"
                value={newFriendName}
                onChange={(e) => setNewFriendName(e.target.value)}
                placeholder="친구 이름 (예: 강민지)"
                required
                className="w-full h-11 rounded-xl border border-[#E5E8EB] px-3 text-[14px]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newFriendYear}
                  onChange={(e) => setNewFriendYear(e.target.value)}
                  placeholder="26학번"
                  className="w-full h-11 rounded-xl border border-[#E5E8EB] px-3 text-[14px]"
                />
                <input
                  type="text"
                  value={newFriendDept}
                  onChange={(e) => setNewFriendDept(e.target.value)}
                  placeholder="학과"
                  className="w-full h-11 rounded-xl border border-[#E5E8EB] px-3 text-[14px]"
                />
              </div>
              <input
                type="text"
                value={newFriendMsg}
                onChange={(e) => setNewFriendMsg(e.target.value)}
                placeholder="상태 메시지 (선택)"
                className="w-full h-11 rounded-xl border border-[#E5E8EB] px-3 text-[14px]"
              />
              <button
                type="submit"
                className="w-full h-12 rounded-2xl text-white font-bold text-[15px] cursor-pointer"
                style={{ backgroundColor: 'var(--brand-accent)' }}
              >
                친구 목록에 추가
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
