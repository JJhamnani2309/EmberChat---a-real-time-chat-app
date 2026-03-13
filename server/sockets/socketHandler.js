const userSocketMap = {}; // Maps userId to an array of socketIds [socketId1, socketId2, ...]
let io;

const getReceiverSocketIds = (receiverId) => {
  return userSocketMap[receiverId] || [];
};

const initSocket = (socketIoInstance) => {
  io = socketIoInstance;
  io.on('connection', (socket) => {
    console.log('User connected', socket.id);

    const userId = socket.handshake.query.userId;
    if (userId) {
      if (!userSocketMap[userId]) {
        userSocketMap[userId] = [];
      }
      userSocketMap[userId].push(socket.id);
      
      // Broadcast to all that this user is online
      io.emit('userOnline', Object.keys(userSocketMap));
    }

    // ------------------------------------

    socket.on('disconnect', () => {
      console.log('User disconnected', socket.id);
      if (userId && userSocketMap[userId]) {
        userSocketMap[userId] = userSocketMap[userId].filter(id => id !== socket.id);
        if (userSocketMap[userId].length === 0) {
          delete userSocketMap[userId];
          io.emit('userOffline', Object.keys(userSocketMap));
        }
      }
    });
  });
};

module.exports = { 
  initSocket, 
  getReceiverSocketIds, 
  getReceiverSocketId: (receiverId) => {
    return userSocketMap[receiverId]?.[0];
  },
  getIo: () => io 
};
