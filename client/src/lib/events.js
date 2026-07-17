export function supportEventsUrl() {
  const token = localStorage.getItem('token');
  if (!token) return null;
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/api/events/ws?token=${encodeURIComponent(token)}`;
}
