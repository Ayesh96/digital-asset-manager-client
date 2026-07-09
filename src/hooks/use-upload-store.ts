import { create } from 'zustand';

export type UploadStatus = 'pending' | 'uploading' | 'processing' | 'success' | 'error';

export interface UploadTask {
  id: string;
  fileName: string;
  progress: number;
  status: UploadStatus;
  errorMessage?: string;
  type: string; // 'file' | 'link'
}

interface UploadStore {
  tasks: Record<string, UploadTask>;
  addTask: (task: Omit<UploadTask, 'progress' | 'status'>) => void;
  updateProgress: (id: string, progress: number) => void;
  updateStatus: (id: string, status: UploadStatus, errorMessage?: string) => void;
  removeTask: (id: string) => void;
  clearCompleted: () => void;
}

export const useUploadStore = create<UploadStore>((set) => ({
  tasks: {},
  addTask: (task) =>
    set((state) => ({
      tasks: {
        ...state.tasks,
        [task.id]: {
          ...task,
          progress: 0,
          status: 'pending',
        },
      },
    })),
  updateProgress: (id, progress) =>
    set((state) => {
      const task = state.tasks[id];
      if (!task) return state;
      return {
        tasks: {
          ...state.tasks,
          [id]: { 
            ...task, 
            progress, 
            status: progress === 100 ? 'processing' : 'uploading' 
          },
        },
      };
    }),
  updateStatus: (id, status, errorMessage) =>
    set((state) => {
      const task = state.tasks[id];
      if (!task) return state;
      return {
        tasks: {
          ...state.tasks,
          [id]: { ...task, status, errorMessage, progress: status === 'success' ? 100 : task.progress },
        },
      };
    }),
  removeTask: (id) =>
    set((state) => {
      const { [id]: _, ...rest } = state.tasks;
      return { tasks: rest };
    }),
  clearCompleted: () =>
    set((state) => {
      const newTasks = { ...state.tasks };
      Object.keys(newTasks).forEach((id) => {
        if (newTasks[id].status === 'success' || newTasks[id].status === 'error') {
          delete newTasks[id];
        }
      });
      return { tasks: newTasks };
    }),
}));
