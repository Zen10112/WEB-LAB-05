import { useEffect, useRef, useState } from 'react';
import {
  compareBanTimelineJsonSchema,
  compareBanTimelineSchema,
  draftCommunityAppealJsonSchema,
  draftCommunityAppealSchema,
  queryEvidenceTelemetryJsonSchema,
  queryEvidenceTelemetrySchema,
} from './toolSchemas.js';

const TOOL_NAMES = [
  'queryEvidenceTelemetry',
  'compareBanTimeline',
  'draftCommunityAppeal',
];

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
          'Drafts and submits a community appeal message validated strictly with Zod inputSchema.',
        inputSchema: draftCommunityAppealJsonSchema,
        annotations: { readOnlyHint: false },
        execute: async (params) => {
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

          const payload = {
            ...parsed.data,
            source: 'agent',
          };
          onDraftAppealRef.current?.(payload);

          return { ok: true, appeal: payload };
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
      if (typeof modelContext.unregisterTool === 'function') {
        for (const name of TOOL_NAMES) {
          modelContext.unregisterTool(name);
        }
      }
    };
  }, []);

  return { status, registeredTools };
}
