let ioInstance = null;

export const initSocket = (io) => {
  ioInstance = io;
  io.on("connection", (socket) => {
    socket.on("join_user_room", (userId) => {
      if (userId) socket.join(`user:${userId}`);
    });
    socket.on("join_chat_room", (chatRoom) => {
      if (chatRoom) socket.join(chatRoom);
    });
    socket.on("chat_typing", ({ chatRoom, fromUserId, isTyping }) => {
      if (!chatRoom || !fromUserId) return;
      socket.to(chatRoom).emit("chat_typing", { fromUserId, isTyping: !!isTyping });
    });
  });
};

export const getIO = () => ioInstance;
