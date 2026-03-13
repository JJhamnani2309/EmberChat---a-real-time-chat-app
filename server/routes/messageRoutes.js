const express = require('express');
const router = express.Router();
const { sendMessage, getMessages, uploadFile, deleteMessage, deleteMessageForMe } = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../utils/upload');

router.get('/:conversationId', protect, getMessages);
router.post('/', protect, sendMessage);
router.post('/upload', protect, upload.single('file'), uploadFile);
router.delete('/:id', protect, deleteMessage);
router.delete('/:id/me', protect, deleteMessageForMe);

module.exports = router;
