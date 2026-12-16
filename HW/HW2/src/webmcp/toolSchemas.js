import { z } from 'zod';
import { evidenceTelemetry } from '../data/evidenceTelemetry.js';

const PLAYER_TAGS = ['Himass', 'TanVuu'];
const VALID_CLIP_IDS = evidenceTelemetry.map((item) => item.clipId);

export const queryEvidenceTelemetrySchema = z
  .object({
    playerTag: z.enum(PLAYER_TAGS).optional(),
    clipId: z.string().trim().min(1).max(64).optional(),
    tournamentStage: z.string().trim().min(1).max(64).optional(),
  })
  .strict();

export const compareBanTimelineSchema = z
  .object({
    playerTag: z.enum(PLAYER_TAGS).optional(),
    eventId: z.string().trim().min(1).max(64).optional(),
    clipId: z.string().trim().min(1).max(64).optional(),
  })
  .strict();

export const draftCommunityAppealSchema = z
  .object({
    authorTag: z.string().trim().min(2).max(40),
    playerTag: z.enum(PLAYER_TAGS),
    clipId: z.enum(VALID_CLIP_IDS),
    message: z.string().trim().min(10).max(500),
  })
  .strict();

export const queryEvidenceTelemetryJsonSchema = {
  type: 'object',
  properties: {
    playerTag: { type: 'string', enum: PLAYER_TAGS },
    clipId: { type: 'string', minLength: 1, maxLength: 64 },
    tournamentStage: { type: 'string', minLength: 1, maxLength: 64 },
  },
  additionalProperties: false,
};

export const compareBanTimelineJsonSchema = {
  type: 'object',
  properties: {
    playerTag: { type: 'string', enum: PLAYER_TAGS },
    eventId: { type: 'string', minLength: 1, maxLength: 64 },
    clipId: { type: 'string', minLength: 1, maxLength: 64 },
  },
  additionalProperties: false,
};

export const draftCommunityAppealJsonSchema = {
  type: 'object',
  properties: {
    authorTag: { type: 'string', minLength: 2, maxLength: 40 },
    playerTag: { type: 'string', enum: PLAYER_TAGS },
    clipId: { type: 'string', enum: VALID_CLIP_IDS },
    message: { type: 'string', minLength: 10, maxLength: 500 },
  },
  required: ['authorTag', 'playerTag', 'clipId', 'message'],
  additionalProperties: false,
};
