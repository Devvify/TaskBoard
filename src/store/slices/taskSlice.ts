import { createSlice } from '@reduxjs/toolkit';

export interface Task {
  id: number;
  title: string;
  description?: string;
  status: 'todo' | 'in-progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high';
  project_id?: number;
  project_name?: string;
  project_color?: string;
  due_date?: string;
  position: number;
  created_at: string;
  updated_at: string;
}

interface TaskState {
  tasks: Task[];
  tasksByStatus: {
    todo: Task[];
    'in-progress': Task[];
    review: Task[];
    done: Task[];
  };
  loading: boolean;
  error: string | null;
}

const initialState: TaskState = {
  tasks: [],
  tasksByStatus: {
    todo: [],
    'in-progress': [],
    review: [],
    done: [],
  },
  loading: false,
  error: null,
};

const taskSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    updateTaskPosition: (state, action) => {
      const { taskId, newPosition, newStatus } = action.payload;
      const task = state.tasks.find(t => t.id === taskId);
      if (task) {
        task.position = newPosition;
        if (newStatus) {
          task.status = newStatus;
        }
      }
    },
  },
});

export const { clearError, updateTaskPosition } = taskSlice.actions;
export default taskSlice.reducer;
