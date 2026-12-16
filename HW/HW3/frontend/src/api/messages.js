function getApiBaseUrl() {
  return (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');
}

export async function fetchRoomMessages(roomId, { signal } = {}) {
  const base = getApiBaseUrl();
  const res = await fetch(`${base}/api/rooms/${roomId}/messages`, { signal });
  if (!res.ok) {
    throw new Error(`Failed to load messages (HTTP ${res.status})`);
  }
  return res.json();
}

export async function sendRoomMessage(roomId, text, idToken) {
  const base = getApiBaseUrl();
  const res = await fetch(`${base}/api/rooms/${roomId}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ text }),
  });

  if (!res.ok) {
    let message = `Failed to send message (HTTP ${res.status})`;
    try {
      const payload = await res.json();
      if (payload?.error) message = payload.error;
    } catch {
      // Keep default HTTP message
    }
    throw new Error(message);
  }

  return res.json();
}
