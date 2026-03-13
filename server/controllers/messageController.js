const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const { getReceiverSocketIds, getIo } = require('../sockets/socketHandler');
const fs = require('fs');
const path = require('path');

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { receiverId, text, messageType } = req.body;
    const senderId = req.user._id;

    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] }
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [senderId, receiverId],
      });
    }

    const receiverSocketIds = getReceiverSocketIds(receiverId);
    const isReceiverOnline = receiverSocketIds.length > 0;

    const newMessage = await Message.create({
      senderId,
      receiverId,
      conversationId: conversation._id,
      text,
      messageType: messageType || 'text',
      status: isReceiverOnline ? 'delivered' : 'sent'
    });

    // Update conversation last message
    conversation.lastMessage = {
      text: text || 'Sent an attachment',
      senderId,
      createdAt: newMessage.createdAt,
      status: newMessage.status
    };
    await conversation.save();

    // SOCKET.IO Functionality
    const io = getIo();
    if (io) {
      const senderSocketIds = getReceiverSocketIds(senderId);
      
      receiverSocketIds.forEach(id => io.to(id).emit('receiveMessage', newMessage));
      // Sync sender's other devices
      senderSocketIds.forEach(id => io.to(id).emit('receiveMessage', newMessage));
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.error('Error in sendMessage:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Upload a file and send as message
// @route   POST /api/messages/upload
// @access  Private
const uploadFile = async (req, res) => {
  try {
    const { receiverId, messageType } = req.body;
    const senderId = req.user._id;

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] }
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [senderId, receiverId],
      });
    }

    // Determine specific message type if not provided
    let finalMessageType = messageType || 'file';
    if (req.file.mimetype.startsWith('image/')) finalMessageType = 'image';

    const fileUrl = `/uploads/${req.file.filename}`;

    const receiverSocketIds = getReceiverSocketIds(receiverId);
    const isReceiverOnline = receiverSocketIds.length > 0;

    const newMessage = await Message.create({
      senderId,
      receiverId,
      conversationId: conversation._id,
      text: '', // No text for pure file messages
      fileUrl,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      messageType: finalMessageType,
      status: isReceiverOnline ? 'delivered' : 'sent'
    });

    // Update conversation last message
    conversation.lastMessage = {
      text: `Sent a ${finalMessageType}`,
      senderId,
      createdAt: newMessage.createdAt,
      status: newMessage.status
    };
    await conversation.save();

    // SOCKET.IO Functionality
    const io = getIo();
    if (io) {
      const senderSocketIds = getReceiverSocketIds(senderId);
      
      receiverSocketIds.forEach(id => io.to(id).emit('receiveMessage', newMessage));
      senderSocketIds.forEach(id => io.to(id).emit('receiveMessage', newMessage));
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.error('Error in uploadFile:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a message for everyone
// @route   DELETE /api/messages/:id
// @access  Private
const deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const message = await Message.findById(id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    // Only sender can delete for everyone
    if (message.senderId.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    message.isDeleted = true;
    message.text = 'This message was deleted';
    message.fileUrl = null;
    message.fileName = null;
    await message.save();

    // Also update conversation last message if this was the last message
    const conversation = await Conversation.findById(message.conversationId);
    if (conversation && conversation.lastMessage && conversation.lastMessage.createdAt.getTime() === message.createdAt.getTime()) {
      conversation.lastMessage.text = 'This message was deleted';
      await conversation.save();
    }

    // Broadcast deletion via Socket.io
    const io = getIo();
    if (io) {
      const receiverSocketIds = getReceiverSocketIds(message.receiverId);
      const senderSocketIds = getReceiverSocketIds(message.senderId);
      
      const deletionData = {
        messageId: message._id,
        conversationId: message.conversationId,
        isDeleted: true,
        text: 'This message was deleted'
      };

      receiverSocketIds.forEach(id => io.to(id).emit('messageDeleted', deletionData));
      senderSocketIds.forEach(id => io.to(id).emit('messageDeleted', deletionData));
    }

    res.json(message);
  } catch (error) {
    console.error('Error in deleteMessage:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a message for me
// @route   DELETE /api/messages/:id/me
// @access  Private
const deleteMessageForMe = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const message = await Message.findById(id);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    if (!message.deletedBy.includes(userId)) {
      message.deletedBy.push(userId);
      await message.save();
    }

    res.json({ message: 'Message deleted for you', id });
  } catch (error) {
    console.error('Error in deleteMessageForMe:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get messages for a conversation
// @route   GET /api/messages/:conversationId
// @access  Private
const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user._id;
    
    // Verify user is part of the conversation
    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }
    if (!conversation.participants.includes(userId)) {
      return res.status(403).json({ message: 'Unauthorized access to conversation' });
    }

    // Filter out messages that the user has "deleted for me"
    const messages = await Message.find({ 
      conversationId,
      deletedBy: { $ne: userId }
    }).sort({ createdAt: 1 });
    
    res.json(messages);
  } catch (error) {
    console.error('Error in getMessages:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { sendMessage, uploadFile, deleteMessage, deleteMessageForMe, getMessages };
