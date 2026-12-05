export function mergeMessages(current, incoming) {
  const byId = new Map(current.map(message => [message._id, message]));
  for (const message of incoming) {
    if (typeof message?._id === 'string' && typeof message.text === 'string') {
      byId.set(message._id, { ...byId.get(message._id), ...message });
    }
  }
  return [...byId.values()].sort((a, b) =>
    String(a.createdAt).localeCompare(String(b.createdAt)) || a._id.localeCompare(b._id));
}

export async function messageRequest(user, path, options = {}) {
  const token = await user.getIdToken();
  options.signal?.throwIfAborted();
  const response = await fetch(`/api/v2/messages${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `Message request failed (${response.status})`);
  return data;
}
