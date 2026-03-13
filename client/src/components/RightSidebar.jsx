import React, { useState } from 'react';

function RightSidebar({ selectedUser, onlineUsers, history }) {
  const [showAllFiles, setShowAllFiles] = useState(false);

  if (!selectedUser) {
    return (
      <aside className="w-80 hidden xl:flex flex-col bg-[#FFF8F0] dark:bg-[#1c1917] border-l-2 border-black/10 h-screen items-center justify-center p-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 dot-grid opacity-20 pointer-events-none"></div>
        <div className="relative z-10">
          <span className="material-symbols-outlined text-4xl text-black/10 mb-4">info</span>
          <p className="text-xs font-bold uppercase tracking-widest text-black/30">Select a vibe to see details</p>
        </div>
      </aside>
    );
  }

  const isOnline = onlineUsers.includes(selectedUser._id);
  const sharedFiles = history.filter(msg => !msg.isDeleted && (msg.messageType === 'image' || msg.messageType === 'file' || msg.messageType === 'doc'));
  const apiBase = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

  const handleOpenFile = (url) => {
    window.open(`${apiBase}${url}`, '_blank', 'noopener,noreferrer');
  };

  const displayedFiles = showAllFiles ? sharedFiles : sharedFiles.slice(0, 4);

  return (
    <aside className="w-80 hidden xl:flex flex-col bg-[#FFF8F0] dark:bg-[#1c1917] border-l-2 border-black/10 h-screen overflow-y-auto text-black dark:text-white font-[Inter] transition-colors relative">
      <div className="absolute inset-0 dot-grid opacity-20 pointer-events-none"></div>

      <div className="p-8 flex flex-col items-center border-b-2 border-black/10 pb-10 pt-12 relative z-10 bg-[#FDE6D2]/20 backdrop-blur-sm">
        <div className="size-32 rounded-3xl border-2 border-black bg-white dark:bg-[#292524] overflow-hidden mb-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative z-10 transition-transform hover:scale-105">
          {selectedUser.profilePicture ? (
            <img src={selectedUser.profilePicture} alt={selectedUser.name} className="w-full h-full object-cover" />
          ) : (
            <span className="material-symbols-outlined w-full h-full flex items-center justify-center text-[#F96006] text-5xl">person</span>
          )}
        </div>

        <h2 className="serif-header text-2xl tracking-tighter mb-1">{selectedUser.name}</h2>
        <div className="flex items-center gap-2">
          <div className={`size-2 rounded-full ${isOnline ? 'bg-green-500 online-pulse' : 'bg-black/20'}`}></div>
          <span className="text-[10px] font-bold uppercase tracking-widest opacity-40">{isOnline ? 'Online' : 'Offline'}</span>
        </div>
      </div>

      <div className="p-6 space-y-8 relative z-10 grow">
        {/* Status Section */}
        <section>
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F96006] mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">bolt</span>
            Current Vibe
          </h3>
          <div className="p-4 bg-white dark:bg-[#292524] border-2 border-black/10 rounded-2xl shadow-sm italic text-sm text-black/60 dark:text-white/60">
            "Stoking the conversation with high heat and even higher energy."
          </div>
        </section>

        {/* Vault Section */}
        <section>
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F96006] mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">inventory_2</span>
            The Vault
          </h3>

          {sharedFiles.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-2">
                {displayedFiles.map((file, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleOpenFile(file.fileUrl)}
                    className="aspect-square bg-white dark:bg-[#292524] border-2 border-black/10 rounded-xl overflow-hidden shadow-sm hover:border-[#F96006] transition-all group cursor-pointer"
                  >
                    {file.messageType === 'image' ? (
                      <img src={`${apiBase}${file.fileUrl}`} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-black/5">
                        <span className="material-symbols-outlined opacity-20">description</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {sharedFiles.length > 4 && (
                <button
                  onClick={() => setShowAllFiles(!showAllFiles)}
                  className="w-full mt-4 py-2 text-[10px] font-black uppercase tracking-widest text-black/40 hover:text-[#F96006] transition-all border-2 border-transparent hover:border-black/5 rounded-xl"
                >
                  {showAllFiles ? 'Show Less' : 'View All Shared'}
                </button>
              )}
            </>
          ) : (
            <div className="p-8 border-2 border-dashed border-black/10 rounded-2xl flex flex-col items-center justify-center text-center">
              <span className="material-symbols-outlined text-black/10 mb-2">folder_off</span>
              <p className="text-[10px] font-bold uppercase tracking-widest text-black/20">Empty Vault</p>
            </div>
          )}
        </section>
      </div>
    </aside>
  );
}

export default RightSidebar;
