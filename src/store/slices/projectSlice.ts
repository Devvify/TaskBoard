import { createSlice } from '@reduxjs/toolkit';

export interface Project {
  id: number;
  name: string;
  description?: string;
  color: string;
  task_count: number;
  completed_tasks: number;
  created_at: string;
  updated_at: string;
}

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  loading: boolean;
  error: string | null;
}

const initialState: ProjectState = {
  projects: [],
  currentProject: null,
  loading: false,
  error: null,
};

const projectSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentProject: (state, action) => {
      state.currentProject = action.payload;
    },
  },
});

export const { clearError, setCurrentProject } = projectSlice.actions;
export default projectSlice.reducer;
