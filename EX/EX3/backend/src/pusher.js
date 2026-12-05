import Pusher from 'pusher';

export function createPusher() {
  const { PUSHER_APP_ID: appId, PUSHER_KEY: key, PUSHER_SECRET: secret, PUSHER_CLUSTER: cluster } = process.env;
  if (!appId || !key || !secret || !cluster) throw new Error('Pusher server configuration is required');
  return new Pusher({ appId, key, secret, cluster, useTLS: true, timeout: 5000 });
}
