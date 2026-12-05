import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { queryEvidenceClips } from '../data/evidenceClips.js';

export function useEvidenceMcp(clips) {
  const clipsRef = useRef(clips);
  const [status, setStatus] = useState('checking');

  useLayoutEffect(() => { clipsRef.current = clips; }, [clips]);

  useEffect(() => {
    const context = document.modelContext;
    if (typeof context?.registerTool !== 'function') {
      setStatus('unsupported');
      return;
    }

    // Current WebMCP uses document.modelContext and abort-based unregistration.
    const controller = new AbortController();
    try {
      const registration = context.registerTool({
        name: 'searchEvidenceClips',
        description: 'Read illustrative FPS telemetry and handcam clip metadata by player. Teaching data only; not real evidence.',
        inputSchema: {
          type: 'object',
          properties: { player: { type: 'string', minLength: 1, maxLength: 80 } },
          required: ['player'],
          additionalProperties: false,
        },
        annotations: { readOnlyHint: true },
        execute: async (input, { signal } = {}) => {
          controller.signal.throwIfAborted();
          signal?.throwIfAborted();
          try {
            return { illustrative: true, clips: queryEvidenceClips(clipsRef.current, input?.player) };
          } catch (error) {
            return { error: error.message };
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
  }, []);

  return status;
}
