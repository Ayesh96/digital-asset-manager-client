import { useState } from 'react';
import { enqueueDeltaJob } from '@/lib/delta-jobs-api';
import { useDeltaJob } from '@/hooks/use-delta-jobs-store';

export default function DeltaJobsTest() {
  const [jobId, setJobId] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const job = useDeltaJob(jobId);

  const handleEnqueue = async () => {
    setError(null);
    try {
      const { id } = await enqueueDeltaJob();
      setJobId(id);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="p-8 max-w-xl">
      <h1 className="text-2xl font-semibold mb-4">Delta Jobs Test</h1>
      <button
        onClick={handleEnqueue}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        Enqueue test job
      </button>
      {error && (
        <div className="mt-4 p-3 bg-red-100 text-red-800 rounded">
          {error}
        </div>
      )}
      {jobId && (
        <div className="mt-4 p-4 bg-gray-100 rounded font-mono text-sm">
          <div>id: {jobId}</div>
          <div>status: {job?.status ?? 'waiting for first ws message...'}</div>
          <div>claimedAt: {job?.claimedAt ?? '—'}</div>
          <div>attempts: {job?.attempts ?? '—'}</div>
          {job?.errorHuman && <div>error: {job.errorHuman}</div>}
        </div>
      )}
    </div>
  );
}
