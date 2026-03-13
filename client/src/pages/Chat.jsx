import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import RightSidebar from '../components/RightSidebar';
import { useSocket } from '../context/SocketContext';
import { useTheme } from '../context/ThemeContext';

function Chat() {
  const [selectedUser, setSelectedUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [conversationHistory, setConversationHistory] = useState([]);
  const { onlineUsers = [] } = useSocket() || {};
  const { theme, toggleTheme } = useTheme();

  // Close sidebar automatically on mobile when a user is selected
  const handleSelectUser = (user) => {
    setSelectedUser(user);
    // Reset history when switching users
    if (selectedUser?._id !== user._id) {
       setConversationHistory([]);
    }
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  return (
    <div className="bg-[#FFF8F0] dark:bg-[#1c1917] font-[Inter] text-black dark:text-white h-screen flex selection:bg-orange-200 selection:text-black relative overflow-hidden transition-colors duration-300">
      <Sidebar 
        onSelectUser={handleSelectUser} 
        selectedUser={selectedUser} 
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      <ChatWindow 
        selectedUser={selectedUser} 
        onMenuClick={() => setIsSidebarOpen(true)}
        onHistoryUpdate={setConversationHistory}
      />
      <RightSidebar 
        selectedUser={selectedUser} 
        onlineUsers={onlineUsers}
        history={conversationHistory}
      />
    </div>
  );
}

export default Chat;
