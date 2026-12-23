import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface PracticeResult {
  questionId: string;
  lectureId: number;
  topic: string;
  correct: boolean;
  timestamp: number;
}

interface AppState {
  theme: 'dark' | 'light';
  sidebarOpen: boolean;
  completedLectures: number[];
  completedLabs: string[];
  bookmarks: string[];
  practiceResults: Record<string, PracticeResult>;

  toggleTheme: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleLectureComplete: (lectureId: number) => void;
  markLabCompleted: (labId: string) => void;
  toggleBookmark: (path: string) => void;
  recordPracticeResult: (result: PracticeResult) => void;
  resetProgress: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'dark',
      sidebarOpen: false,
      completedLectures: [],
      completedLabs: [],
      bookmarks: [],
      practiceResults: {},

      toggleTheme: () =>
        set((state) => {
          const next = state.theme === 'dark' ? 'light' : 'dark';
          if (typeof document !== 'undefined') {
            document.documentElement.classList.toggle('dark', next === 'dark');
          }
          return { theme: next };
        }),

      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      toggleLectureComplete: (lectureId) =>
        set((state) => ({
          completedLectures: state.completedLectures.includes(lectureId)
            ? state.completedLectures.filter((id) => id !== lectureId)
            : [...state.completedLectures, lectureId].sort((a, b) => a - b),
        })),

      markLabCompleted: (labId) =>
        set((state) => ({
          completedLabs: state.completedLabs.includes(labId)
            ? state.completedLabs
            : [...state.completedLabs, labId],
        })),

      toggleBookmark: (path) =>
        set((state) => ({
          bookmarks: state.bookmarks.includes(path)
            ? state.bookmarks.filter((p) => p !== path)
            : [...state.bookmarks, path],
        })),

      recordPracticeResult: (result) =>
        set((state) => ({
          practiceResults: {
            ...state.practiceResults,
            [result.questionId]: result,
          },
        })),

      resetProgress: () =>
        set({
          completedLectures: [],
          completedLabs: [],
          bookmarks: [],
          practiceResults: {},
        }),
    }),
    {
      name: 'embeddedlab-progress-v1',
      onRehydrateStorage: () => (state) => {
        if (state && typeof document !== 'undefined') {
          document.documentElement.classList.toggle('dark', state.theme === 'dark');
        }
      },
    }
  )
);
