import { create } from 'zustand';

const useStore = create((set) => ({
  // UI State
  sidebarOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  // Cache
  movies: [],
  actors: [],
  tags: [],
  
  setMovies: (movies) => set({ movies }),
  setActors: (actors) => set({ actors }),
  setTags: (tags) => set({ tags }),
}));

export default useStore;

