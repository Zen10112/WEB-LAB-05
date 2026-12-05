import mongoose from 'mongoose';

export const roomIdPattern = /^[A-Za-z0-9_-]{1,64}$/;
export const messageRoles = ['user', 'moderator', 'admin'];

const messageSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true, maxlength: 2000 },
  roomId: { type: String, required: true, match: roomIdPattern },
  senderUid: { type: String, required: true, maxlength: 128 },
  senderName: { type: String, required: true, trim: true, maxlength: 256 },
  role: { type: String, required: true, enum: messageRoles, default: 'user' },
}, { timestamps: true });

export const Message = mongoose.model('Message', messageSchema);
