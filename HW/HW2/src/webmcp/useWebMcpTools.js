import { useEffect, useRef, useState } from 'react';
import {
  compareBanTimelineJsonSchema,
  compareBanTimelineSchema,
  draftCommunityAppealJsonSchema,
  draftCommunityAppealSchema,
  queryEvidenceTelemetryJsonSchema,
  queryEvidenceTelemetrySchema,
} from './toolSchemas.js';
import {
  detectPromptInjection,
  isConsentApproved,
  sanitizeUntrustedText,
  wrapUntrustedChatData,
} from './safety.js';

export function useWebMcpTools({ telemetryList, timelineList, onDraftAppeal }) {
  const telemetryRef = useRef(telemetryList);
  const timelineRef = useRef(timelineList);
  const onDraftAppealRef = useRef(onDraftAppeal);
  const [status, setStatus] = useState('checking');
  const [registeredTools, setRegisteredTools] = useState([]);

  useEffect(() => {
    telemetryRef.current = telemetryList;
  }, [telemetryList]);

  useEffect(() => {
    timelineRef.current = timelineList;
  }, [timelineList]);

  useEffect(() => {
    onDraftAppealRef.current = onDraftAppeal;
  }, [onDraftAppeal]);

  useEffect(() => {
    if (
      typeof navigator === 'undefined' ||
      !('modelContext' in navigator) ||
      typeof navigator.modelContext?.registerTool !== 'function'
    ) {
      setStatus('unsupported');
      setRegisteredTools([]);
      return undefined;
    }

    const modelContext = navigator.modelContext;
    const registered = [];
    let isMounted = true;

    const tools = [
      {
        name: 'queryEvidenceTelemetry',
        description:
          'Returns 60fps handcam POV fps stability, vertical weapon recoil, and desync telemetry metrics.',
        inputSchema: queryEvidenceTelemetryJsonSchema,
        annotations: { readOnlyHint: true },
        execute: async (params = {}) => {
          const parsed = queryEvidenceTelemetrySchema.safeParse(params ?? {});
          if (!parsed.success) {
            return {
              ok: false,
              error: 'Invalid inputSchema for queryEvidenceTelemetry',
              issues: parsed.error.issues.map((i) => ({
                path: i.path.join('.'),
                message: i.message,
              })),
            };
          }

          const { playerTag, clipId, tournamentStage } = parsed.data;
          const metrics = telemetryRef.current.filter(
            (item) =>
              (!playerTag || item.playerTag === playerTag) &&
              (!clipId || item.clipId === clipId) &&
              (!tournamentStage || item.tournamentStage === tournamentStage),
          );

          return { ok: true, count: metrics.length, metrics };
        },
      },
      {
        name: 'compareBanTimeline',
        description:
          'Compares official Sept 23, 2026 server ban log timestamps against 60fps handcam POV proof.',
        inputSchema: compareBanTimelineJsonSchema,
        annotations: { readOnlyHint: true },
        execute: async (params = {}) => {
          const parsed = compareBanTimelineSchema.safeParse(params ?? {});
          if (!parsed.success) {
            return {
              ok: false,
              error: 'Invalid inputSchema for compareBanTimeline',
              issues: parsed.error.issues.map((i) => ({
                path: i.path.join('.'),
                message: i.message,
              })),
            };
          }

          const { playerTag, eventId, clipId } = parsed.data;
          const comparisons = timelineRef.current.filter(
            (item) =>
              (!playerTag || item.playerTag === playerTag) &&
              (!eventId || item.eventId === eventId) &&
              (!clipId || item.clipId === clipId),
          );

          return { ok: true, count: comparisons.length, comparisons };
        },
      },
      {
        name: 'draftCommunityAppeal',
        description:
          'Drafts and submits a community appeal message validated strictly with Zod inputSchema and protected by Human-in-the-Loop consent.',
        inputSchema: draftCommunityAppealJsonSchema,
        annotations: { readOnlyHint: false },
        execute: async (params, client) => {
          const parsed = draftCommunityAppealSchema.safeParse(params);
          if (!parsed.success) {
            return {
              ok: false,
              error: 'Invalid inputSchema for draftCommunityAppeal',
              issues: parsed.error.issues.map((i) => ({
                path: i.path.join('.'),
                message: i.message,
              })),
            };
          }

          if (
            detectPromptInjection(parsed.data.authorTag) ||
            detectPromptInjection(parsed.data.message)
          ) {
            return {
              ok: false,
              blocked: true,
              error: 'Prompt-injection pattern detected in untrusted input.',
            };
          }

          const cleanAuthor = sanitizeUntrustedText(parsed.data.authorTag);
          const bounded = wrapUntrustedChatData(parsed.data.message);
          if (cleanAuthor.length < 2 || bounded.cleanText.length < 10) {
            return {
              ok: false,
              error: 'Sanitized input does not meet minimum length requirements.',
            };
          }

          if (!client || typeof client.requestUserInteraction !== 'function') {
            return {
              ok: false,
              cancelled: true,
              error:
                'Human-in-the-loop consent gate unavailable; silent mutations are forbidden.',
            };
          }

          let consentResult;
          try {
            consentResult = await client.requestUserInteraction({
              reason: `Confirm posting community appeal for ${parsed.data.playerTag} (${parsed.data.clipId})`,
              action: 'draftCommunityAppeal',
              preview: {
                authorTag: cleanAuthor,
                playerTag: parsed.data.playerTag,
                clipId: parsed.data.clipId,
                message: bounded.cleanText,
              },
            });
          } catch {
            return {
              ok: false,
              cancelled: true,
              error: 'User cancelled or consent interaction failed.',
            };
          }

          if (!isMounted) {
            return {
              ok: false,
              cancelled: true,
              error: 'Component unmounted before consent completed.',
            };
          }

          if (!isConsentApproved(consentResult)) {
            return {
              ok: false,
              cancelled: true,
              error: 'User rejected the community appeal action.',
            };
          }

          const payload = {
            authorTag: cleanAuthor,
            playerTag: parsed.data.playerTag,
            clipId: parsed.data.clipId,
            message: bounded.cleanText,
            boundedData: bounded.boundedText,
            trustLevel: bounded.trustLevel,
            source: 'agent',
          };
          onDraftAppealRef.current?.(payload);

          return { ok: true, approved: true, appeal: payload };
        },
      },
    ];

    try {
      for (const tool of tools) {
        modelContext.registerTool(tool);
        registered.push(tool.name);
      }
      setStatus('registered');
      setRegisteredTools(registered);
    } catch {
      for (const name of registered) {
        if (typeof modelContext.unregisterTool === 'function') {
          modelContext.unregisterTool(name);
        }
      }
      setStatus('error');
      setRegisteredTools([]);
      return undefined;
    }

    return () => {
      isMounted = false;
      if (typeof modelContext.unregisterTool === 'function') {
        for (const name of registered) {
          try {
            modelContext.unregisterTool(name);
          } catch {
            // Continue unregistering remaining tools on cleanup
          }
        }
      }
    };
  }, []);

  return { status, registeredTools };
}
