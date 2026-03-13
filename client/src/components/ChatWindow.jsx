import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import EmojiPicker from 'emoji-picker-react';
import { useTheme } from '../context/ThemeContext';

function ChatWindow({ selectedUser, onMenuClick, onHistoryUpdate }) {
  const { user: currentUser } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const { theme, toggleTheme } = useTheme();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [conversationId, setConversationId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const pressTimer = useRef(null);

  useEffect(() => {
    if (!selectedUser) return;

    const fetchOrCreateConversation = async () => {
      try {
        const { data: convData } = await api.post('/conversations', {
          receiverId: selectedUser._id
        });
        setConversationId(convData._id);

        const { data: messagesData } = await api.get(`/messages/${convData._id}`);
        setMessages(messagesData);
        onHistoryUpdate?.(messagesData);
      } catch (error) {
        console.error('Failed to fetch conversation/messages', error);
      }
    };

    fetchOrCreateConversation();
  }, [selectedUser]);

  useEffect(() => {
    if (socket) {
      const handleReceiveMessage = (message) => {
        if (conversationId && message.conversationId === conversationId) {
          setMessages((prev) => {
            const existingIndex = prev.findIndex(m => m._id === message._id);
            if (existingIndex !== -1) {
              const updated = [...prev];
              updated[existingIndex] = { ...updated[existingIndex], ...message };
              onHistoryUpdate?.(updated);
              return updated;
            }
            const updated = [...prev, message];
            onHistoryUpdate?.(updated);
            return updated;
          });
        }
      };

      const handleMessageDeleted = (data) => {
        if (conversationId && data.conversationId === conversationId) {
          setMessages((prev) => {
            const updated = prev.map(msg =>
              msg._id === data.messageId ? { ...msg, ...data } : msg
            );
            onHistoryUpdate?.(updated);
            return updated;
          });
        }
      };

      socket.on('receiveMessage', handleReceiveMessage);
      socket.on('messageDeleted', handleMessageDeleted);

      return () => {
        socket.off('receiveMessage', handleReceiveMessage);
        socket.off('messageDeleted', handleMessageDeleted);
      };
    }
  }, [socket, conversationId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
    const timer = setTimeout(scrollToBottom, 100);
    return () => clearTimeout(timer);
  }, [messages]);

  useEffect(() => {
    const handleClickOutside = () => {
      setActiveMenuId(null);
      setShowEmojiPicker(false);
    };
    window.addEventListener('click', handleClickOutside);
    return () => window.removeEventListener('click', handleClickOutside);
  }, []);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    try {
      const { data } = await api.post('/messages', {
        receiverId: selectedUser._id,
        text: newMessage
      });
      setMessages((prev) => {
        if (prev.find(m => m._id === data._id)) return prev;
        const updated = [...prev, data];
        onHistoryUpdate?.(updated);
        return updated;
      });
      setNewMessage('');
      setShowEmojiPicker(false);
    } catch (error) {
      console.error('Failed to send message', error);
    }
  };

  const onEmojiClick = (emojiData) => {
    setNewMessage((prev) => prev + emojiData.emoji);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !selectedUser) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('receiverId', selectedUser._id);

    setUploading(true);
    try {
      const { data } = await api.post('/messages/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMessages((prev) => {
        if (prev.find(m => m._id === data._id)) return prev;
        const updated = [...prev, data];
        onHistoryUpdate?.(updated);
        return updated;
      });
    } catch (error) {
      console.error('Failed to upload file', error);
      alert('Failed to upload file. Max size: 10MB');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteForEveryone = async (messageId) => {
    if (!window.confirm('Delete this message for everyone?')) return;
    try {
      await api.delete(`/messages/${messageId}`);
      setMessages((prev) => {
        const updated = prev.map(msg =>
          msg._id === messageId ? { ...msg, isDeleted: true, text: 'This message was deleted', fileUrl: null } : msg
        );
        onHistoryUpdate?.(updated);
        return updated;
      });
    } catch (error) {
      console.error('Failed to delete message', error);
    }
  };

  const handleDeleteForMe = async (messageId) => {
    if (!window.confirm('Delete this message for you?')) return;
    try {
      await api.delete(`/messages/${messageId}/me`);
      setMessages((prev) => {
        const updated = prev.filter(msg => msg._id !== messageId);
        onHistoryUpdate?.(updated);
        return updated;
      });
    } catch (error) {
      console.error('Failed to delete message for me', error);
    }
  };

  const handleTouchStart = (msgId) => {
    pressTimer.current = setTimeout(() => {
      setActiveMenuId(msgId);
    }, 600);
  };

  const handleTouchEnd = () => {
    clearTimeout(pressTimer.current);
  };


if (!selectedUser) {
  return (
    <main className="flex-1 flex flex-col bg-[var(--ember-bg)] dark:bg-[#1c1917] relative transition-colors h-full overflow-hidden">
      {/* Top Navigation Row (Visible on all screen sizes) */}
      <div className="absolute top-0 left-0 w-full flex items-center justify-between p-6 z-30 pointer-events-none">
        {/* Mobile Menu Button - Left */}
        <button
          onClick={onMenuClick}
          className="lg:hidden size-10 flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-all pointer-events-auto"
        >
          <span className="material-symbols-outlined text-2xl">menu</span>
        </button>

        {/* Theme Toggle Button - Right (Visible on Laptop and Mobile) */}
        <button
          onClick={(e) => { e.stopPropagation(); toggleTheme(); }}
          className="ml-auto size-10 flex items-center justify-center text-[#F97316] hover:bg-black/5 dark:hover:bg-white/5 rounded-full theme-toggle-animate transition-all pointer-events-auto"
          title={theme === 'dark' ? 'Awaken the sun' : 'Embrace the moon'}
        >
          <span className="material-symbols-outlined text-2xl">
            {theme === 'dark' ? 'light_mode' : 'dark_mode'}
          </span>
        </button>
      </div>

      {/* Main Empty State Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 text-center relative z-10">
        <div className="absolute inset-0 dot-grid opacity-30 pointer-events-none"></div>
        <div className="flex flex-col items-center gap-6">
          <div className="size-20 bg-[#FDE6D2] dark:bg-black/20 rounded-3xl flex items-center justify-center border border-black/5 animate-pulse">
            <span className="material-symbols-outlined text-4xl text-[#F97316]">local_fire_department</span>
          </div>
          <div>
            <h2 className="serif-header text-3xl tracking-tight mb-2">EmberChat</h2>
            <p className="text-sm text-black/40 dark:text-white/40 max-w-[240px] leading-relaxed">
              Select a vibe to start the conversation...!
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

  const isOnline = onlineUsers.includes(selectedUser._id);
  const apiBase = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

  const renderMessageContent = (msg) => {
    if (msg.isDeleted) {
      return (
        <p className="text-sm italic opacity-60 flex items-center gap-2 font-medium">
          <span className="material-symbols-outlined text-base">block</span>
          This message was deleted
        </p>
      );
    }

    if (msg.messageType === 'image') {
      return (
        <div className="flex flex-col gap-2">
          <div className="border border-black/5 overflow-hidden rounded-xl">
            <a href={`${apiBase}${msg.fileUrl}`} target="_blank" rel="noreferrer" className="block">
              <img
                src={`${apiBase}${msg.fileUrl}`}
                alt={msg.fileName}
                className="max-w-full max-h-72 object-cover"
              />
            </a>
          </div>
          {msg.text && <p className="text-sm lg:text-base font-bold leading-normal">{msg.text}</p>}
        </div>
      );
    }

    if (msg.messageType === 'file' || msg.messageType === 'doc') {
      return (
        <a
          href={`${apiBase}${msg.fileUrl}`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 p-3 bg-black/5 dark:bg-white/5 rounded-xl hover:bg-black/10 transition-all"
        >
          <div className="size-10 bg-[#F97316] rounded-lg flex items-center justify-center text-white">
            <span className="material-symbols-outlined">description</span>
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold truncate w-32 sm:w-48">{msg.fileName}</p>
          </div>
          <span className="material-symbols-outlined text-base opacity-60 ml-auto">download</span>
        </a>
      );
    }

    return <p className="text-sm lg:text-base font-semibold leading-normal whitespace-pre-wrap break-words">{msg.text}</p>;
  };

  return (
    <main className="flex-1 flex flex-col h-full bg-[#FFF8F0] dark:bg-[#1c1917] relative overflow-hidden font-[Inter] transition-colors">
      <div className="absolute inset-0 dot-grid opacity-60 pointer-events-none"></div>

      {/* Header */}
      <header className="h-20 bg-white/90 dark:bg-[#1c1917]/90 backdrop-blur-md border-b-2 border-black/10 flex items-center justify-between px-6 shrink-0 z-20">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden size-10 flex items-center justify-center hover:bg-black/5 rounded-full transition-all"
          >
            <span className="material-symbols-outlined text-2xl">menu</span>
          </button>

          <div className="size-11 rounded-xl border border-black/5 relative overflow-hidden bg-[#FDE6D2] dark:bg-black/20">
            {selectedUser.profilePicture ? (
              <img src={selectedUser.profilePicture} alt={selectedUser.name} className="w-full h-full object-cover" />
            ) : (
              <span className="material-symbols-outlined w-full h-full flex items-center justify-center text-[#F97316]">person</span>
            )}
            {isOnline && (
              <div className="absolute bottom-0 right-0 size-2.5 bg-green-500 border-2 border-white dark:border-[#1c1917] rounded-full"></div>
            )}
          </div>

          <div className="overflow-hidden">
            <h2 className="text-lg font-black truncate tracking-tighter">{selectedUser.name}</h2>
            <div className="flex items-center gap-2">
              <div className={`size-2 rounded-full ${isOnline ? 'bg-green-500 online-pulse' : 'bg-black/20'}`}></div>
              <span className="text-[11px] font-bold opacity-50 uppercase tracking-[0.15em] leading-none">{isOnline ? 'Online' : 'Offline'}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Animated Theme Toggle */}
          <button
            onClick={(e) => { e.stopPropagation(); toggleTheme(); }}
            className="size-10 flex items-center justify-center text-[#F97316] hover:bg-black/5 dark:hover:bg-white/5 rounded-full theme-toggle-animate transition-all"
            title={theme === 'dark' ? 'Awaken the sun' : 'Embrace the moon'}
          >
            <span className="material-symbols-outlined text-2xl">
              {theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          <button className="size-10 flex items-center justify-center text-black/40 hover:text-black dark:hover:text-white transition-colors">
            <span className="material-symbols-outlined text-xl">search</span>
          </button>
          <button className="size-10 flex items-center justify-center text-black/40 hover:text-black dark:hover:text-white transition-colors">
            <span className="material-symbols-outlined text-xl">more_vert</span>
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 relative z-10 custom-scrollbar scroll-smooth">
        {messages.map((msg, index) => {
          const isSentByMe = msg.senderId === currentUser?._id;
          const isMenuOpen = activeMenuId === msg._id;

          return (
            <div
              key={msg._id || index}
              className={`flex flex-col ${isSentByMe ? 'items-end' : 'items-start'} group max-w-full`}
              onTouchStart={() => handleTouchStart(msg._id)}
              onTouchEnd={handleTouchEnd}
            >
              <div className={`relative flex items-end gap-2 max-w-[88%] ${isSentByMe ? 'flex-row-reverse' : ''}`}>
                <div className={`p-4 lg:p-5 text-sm font-semibold ${isSentByMe
                    ? 'bg-[#F96006] text-white rounded-2xl rounded-tr-none shadow-md'
                    : 'bg-white dark:bg-[#292524] text-black dark:text-white rounded-2xl rounded-tl-none border-2 border-black/5 shadow-sm'
                  }`}>
                  {renderMessageContent(msg)}

                  {!msg.isDeleted && (
                    <button
                      onClick={(e) => { e.stopPropagation(); setActiveMenuId(isMenuOpen ? null : msg._id); }}
                      className={`absolute top-1 ${isSentByMe ? '-left-8' : '-right-8'} opacity-0 group-hover:opacity-100 p-1 text-black/20 hover:text-black transition-opacity`}
                    >
                      <span className="material-symbols-outlined text-sm">more_vert</span>
                    </button>
                  )}

                  {isMenuOpen && (
                    <div className={`absolute top-0 ${isSentByMe ? 'right-full mr-2' : 'left-full ml-2'} z-30 bg-white dark:bg-[#1c1917] shadow-xl border border-black/5 py-1 rounded-xl overflow-hidden min-w-[120px]`}>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteForMe(msg._id); setActiveMenuId(null); }}
                        className="w-full px-4 py-2 text-left text-[10px] font-bold uppercase tracking-widest hover:bg-black/5 flex items-center gap-2"
                      >
                        <span className="material-symbols-outlined text-sm">person_off</span>
                        For Me
                      </button>
                      {isSentByMe && !msg.isDeleted && (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDeleteForEveryone(msg._id); setActiveMenuId(null); }}
                          className="w-full px-4 py-2 text-left text-[10px] font-bold uppercase tracking-widest text-red-500 hover:bg-black/5 flex items-center gap-2 border-t border-black/5"
                        >
                          <span className="material-symbols-outlined text-sm">delete</span>
                          Everyone
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {isSentByMe && !msg.isDeleted && (
                  <div className="flex items-center opacity-30 pb-1">
                    {msg.status === 'sent' && (
                      <span className="material-symbols-outlined text-[12px]">done</span>
                    )}
                    {(msg.status === 'delivered' || msg.status === 'read') && (
                      <span className={`material-symbols-outlined text-[12px] ${msg.status === 'read' ? 'text-blue-500' : ''}`}>done_all</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Emoji Picker Overlay */}
      {showEmojiPicker && (
        <div className="absolute bottom-24 left-6 z-50 shadow-2xl rounded-2xl overflow-hidden border border-black/5" onClick={(e) => e.stopPropagation()}>
          <EmojiPicker
            onEmojiClick={onEmojiClick}
            theme={theme}
            width={320}
            height={360}
            skinTonesDisabled
            searchDisabled
            previewConfig={{ showPreview: false }}
          />
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 lg:p-6 bg-white/80 dark:bg-[#1c1917]/80 backdrop-blur-md border-t border-black/5 shrink-0 relative z-20">
        <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto">
          <div className="flex items-center gap-2 bg-[#FDE6D2] dark:bg-black/20 px-4 py-2 rounded-2xl transition-all focus-within:ring-2 focus-within:ring-[#F97316]">
            <input
              type="file"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileUpload}
            />
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
              className="size-10 flex items-center justify-center text-[#F97316] hover:bg-white rounded-full transition-all"
            >
              <span className="material-symbols-outlined text-2xl font-black">{uploading ? 'sync' : 'add'}</span>
            </button>
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              disabled={uploading}
              onFocus={() => setShowEmojiPicker(false)}
              className="flex-1 bg-transparent border-none focus:ring-0 text-sm lg:text-base text-[#F97316] dark:text-white font-medium opacity-65 placeholder:text/120"
              placeholder={uploading ? "Stoking..." : "Keep the vibes warm..."}
            />
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setShowEmojiPicker(!showEmojiPicker); }}
                className="size-10 flex items-center justify-center text-black/20 hover:text-[#F97316] transition-all"
              >
                <span className="material-symbols-outlined text-2xl">mood</span>
              </button>
              <button
                type="submit"
                disabled={!newMessage.trim() || uploading}
                className="size-10 bg-[#F97316] hover:bg-[#EA580C] flex items-center justify-center text-white rounded-xl shadow-lg active:scale-95 transition-all disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-xl font-black">send</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}

export default ChatWindow;
