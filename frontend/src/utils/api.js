export async function api(path, method = 'GET', body) {
  const response = await fetch('/api' + path, {
    method,
    ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'The service is unavailable. Try again shortly.');
  return data;
}
