import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useNavigate } from 'react-router-dom';

function Sidebar({ onSelectUser, selectedUser, isOpen, onClose }) {
  const { users, logout } = useAuth();
  const { onlineUsers } = useSocket();
  const [search, setSearch] = useState('');
  const searchRef = useRef(null);
  const navigate = useNavigate();

  const handleNewChat = () => {
    searchRef.current?.focus();
  };

  const filteredUsers = (users || []).filter(u => 
    u.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={onClose}
        ></div>
      )}

      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-80 flex flex-col bg-[#FFF8F0] dark:bg-[#1c1917] border-r-2 border-black/10 h-screen transition-transform duration-300 ease-in-out lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} text-black dark:text-white font-[Inter] shadow-xl`}>
        {/* <div className="absolute inset-0 dot-grid opacity-20 pointer-events-none"></div> */}
        <div className="flex flex-col h-full relative z-10">
          {/* Header */}
          <div className="p-8 border-b-2 border-black/10 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-3 mb-8">
              <div className="flex items-center gap-3">
                <div className="size-10 bg-[#F96006] border-2 border-black flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                  <span className="material-symbols-outlined text-white text-xl">local_fire_department</span>
                </div>
                <h1 className="serif-header text-2xl tracking-tighter">EmberChat</h1>
              
              </div>
              {/* Close Button */}
              <button 
                onClick={onClose}
                className="absolute top-3 right-3 size-7 flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-all lg:hidden"
                title="Close Sidebar"
              >
                <span className="material-symbols-outlined text-2xl opacity-60">close</span>
              </button>
            </div>
            
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-black/500 group-focus-within:text-[#F96006] transition-colors">search</span>
              <input 
                type="text"
                ref={searchRef}
                className="w-full bg-white dark:bg-[#292524] border-2 border-black/10 focus:border-[#F96006] px-12 py-3.5 text-sm font-medium rounded-2xl transition-all outline-none shadow-sm focus:ring-4 focus:ring-[#F96006]/10 opacity-60 placeholder:text-black/120" 
                placeholder="Find a vibe..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* User List */}
          <div className="flex flex-col gap-1 grow overflow-y-auto p-4 custom-scrollbar">
            {filteredUsers.map((u) => {
              const isOnline = onlineUsers.includes(u._id);
              const isSelected = selectedUser?._id === u._id;
              
              return (
                <button 
                  key={u._id}
                  onClick={() => onSelectUser(u)}
                  className={`flex items-center gap-4 p-4 rounded-2xl transition-all text-left relative group ${
                    isSelected 
                    ? 'bg-[#F96006] text-white shadow-lg scale-[1.02]' 
                    : 'hover:bg-black/5 dark:hover:bg-white/5 border border-transparent hover:border-black/5'
                  }`}
                >
                  <div className="relative shrink-0">
                    <div className="size-12 rounded-xl overflow-hidden bg-white dark:bg-[#1c1917] border border-black/10 shadow-sm transition-transform group-hover:scale-105">
                      {u.profilePicture ? (
                        <img src={u.profilePicture} alt={u.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="material-symbols-outlined w-full h-full flex items-center justify-center text-black/20">person</span>
                      )}
                    </div>
                    {isOnline && (
                      <div className="absolute -bottom-0.5 -right-0.5 size-3.5 bg-green-500 border-2 border-[#FFF8F0] dark:border-[#1c1917] rounded-full online-pulse"></div>
                    )}
                  </div>
                  <div className="overflow-hidden flex-1">
                    <div className="flex justify-between items-start mb-0.5">
                      <span className="text-sm font-bold truncate pr-2 tracking-tight">
                        {u.name}
                      </span>
                    </div>
                    <p className={`text-[10px] font-medium truncate leading-none uppercase tracking-widest ${isSelected ? 'text-white/80' : 'text-black/40 dark:text-white/40'}`}>
                      {isOnline ? 'Online' : 'Offline'}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Footer Area */}
          <div className="p-6 border-t border-black/5 flex flex-col gap-3">
            <button 
              onClick={handleNewChat}
              className="w-full bg-[#000000] hover:bg-zinc-800 text-white py-4 font-bold rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95"
            >
              <span className="material-symbols-outlined text-sm">add_box</span>
              New Chat
            </button>
            <button 
              onClick={logout}
              className="flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest text-black/120 opacity-60 hover:text-red-500 hover:opacity-100 transition-all pt-2"
            >
              <span className="material-symbols-outlined text-xs">logout</span>
              Sign Out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
