const Conversation = require('../models/Conversation');

// @desc    Create or get a one-to-one conversation
// @route   POST /api/conversations
// @access  Private
const createConversation = async (req, res) => {
  try {
    const { receiverId } = req.body;
    const senderId = req.user._id;

    // Check if conversation exists
    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] }
    }).populate('participants', '-password');

    if (conversation) {
      return res.status(200).json(conversation);
    }

    // Create new conversation
    conversation = await Conversation.create({
      participants: [senderId, receiverId]
    });

    const populatedConversation = await Conversation.findById(conversation._id)
      .populate('participants', '-password');

    res.status(201).json(populatedConversation);
  } catch (error) {
    console.error('Error creating conversation:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user conversations
// @route   GET /api/conversations
// @access  Private
const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id
    })
      .populate('participants', '-password')
      .populate('lastMessage.senderId', 'name email profilePicture')
      .sort({ updatedAt: -1 });

    res.status(200).json(conversations);
  } catch (error) {
    console.error('Error getting conversations:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createConversation, getConversations };
