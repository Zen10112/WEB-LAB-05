import mongoose from 'mongoose';

export const ALLOWED_ROOMS = [
  'community-appeal-hub',
  'hen-ho-nhung-khong-yeu',
];

const messageSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      enum: ALLOWED_ROOMS,
      index: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 1000,
    },
    authorUid: {
      type: String,
      required: true,
      trim: true,
    },
    authorName: {
      type: String,
      required: true,
      trim: true,
    },
    authorEmail: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { timestamps: true },
);

messageSchema.index({ roomId: 1, createdAt: 1 });

export const Message =
  mongoose.models.Message || mongoose.model('Message', messageSchema);
