import { create } from 'zustand';

export type DeltaJobState = {
  id: string;
  status: 'queued' | 'processing' | 'done' | 'failed';
  claimedAt: string | null;
  errorHuman: string | null;
  attempts: number;
};

interface DeltaJobsStore {
  jobs: Record<string, DeltaJobState>;
  upsertJob: (job: DeltaJobState) => void;
}

export const useDeltaJobsStore = create<DeltaJobsStore>((set) => ({
  jobs: {},
  upsertJob: (job) =>
    set((s) => ({ jobs: { ...s.jobs, [job.id]: job } })),
}));

export const useDeltaJob = (id: string | undefined): DeltaJobState | undefined =>
  useDeltaJobsStore((s) => (id ? s.jobs[id] : undefined));
