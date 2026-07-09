export async function enqueueDeltaJob(): Promise<{ id: string }> {
  const res = await fetch('/api/delta-jobs', {
    method: 'POST',
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error(`enqueueDeltaJob failed: ${res.status}`);
  }
  return res.json();
}
