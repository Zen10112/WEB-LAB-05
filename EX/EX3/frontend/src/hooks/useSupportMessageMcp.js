import { useEffect, useState } from 'react';
import { messageRequest } from '../messages.js';

const cancelled = reason => ({ cancelled: true, reason });

export function useSupportMessageMcp(user) {
  const [status, setStatus] = useState('signed-out');

  useEffect(() => {
    if (!user?.uid) {
      setStatus('signed-out');
      return;
    }
    const context = document.modelContext;
    if (typeof context?.registerTool !== 'function') {
      setStatus('unsupported');
      return;
    }
    const controller = new AbortController();
    try {
      const registration = context.registerTool({
        name: 'sendSupportMessage',
        description: 'Post a public support message to a room only after the user reviews and approves the exact room and message. Cancel if interaction is unavailable.',
        inputSchema: {
          type: 'object',
          properties: {
            roomId: { type: 'string', pattern: '^[A-Za-z0-9_-]{1,64}$' },
            message: { type: 'string', minLength: 1, maxLength: 2000 },
          },
          required: ['roomId', 'message'],
          additionalProperties: false,
        },
        annotations: { readOnlyHint: false },
        execute: async (input, client = {}) => {
          // Snapshot primitives so the reviewed values cannot change while awaiting approval.
          const roomId = input?.roomId;
          const message = typeof input?.message === 'string' ? input.message.trim() : '';
          if (typeof roomId !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(roomId) || !message || message.length > 2000) {
            return { error: 'A valid roomId and message (1–2000 characters) are required' };
          }
          const signal = client.signal
            ? AbortSignal.any([controller.signal, client.signal]) : controller.signal;
          if (signal.aborted) return cancelled('Tool execution was cancelled');
          // The historical WebMCP proposal places this capability on the execution client.
          // Current clients may omit it: do not replace it or bypass confirmation.
          if (typeof client.requestUserInteraction !== 'function') {
            return cancelled('User confirmation is unavailable in this WebMCP client');
          }
          let approved = false;
          let prompted = false;
          try {
            const confirmed = await client.requestUserInteraction(async () => {
              if (signal.aborted || prompted) return false;
              prompted = true;
              approved = window.confirm(`Post a public support message?\n\nRoom: ${roomId}\n\nMessage:\n${message}`) === true;
              return approved;
            });
            if (confirmed !== true || !approved || signal.aborted) return cancelled('User did not approve this message');
          } catch {
            return cancelled('User confirmation could not be completed');
          }
          try {
            return await messageRequest(user, '', {
              method: 'POST', body: JSON.stringify({ roomId, text: message }), signal,
            });
          } catch (error) {
            if (signal.aborted) return cancelled('Tool execution was cancelled');
            return { error: `${error.message}. The send outcome may be uncertain; check room history before retrying.` };
          }
        },
      }, { signal: controller.signal });
      Promise.resolve(registration).then(() => {
        if (!controller.signal.aborted) setStatus('registered');
      }).catch(() => {
        if (!controller.signal.aborted) setStatus('error');
      });
    } catch {
      setStatus('error');
    }
    return () => controller.abort();
  }, [user]);

  return status;
}
