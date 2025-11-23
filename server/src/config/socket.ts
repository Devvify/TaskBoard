import { Socket, Server } from 'socket.io';

export const handleSocketConnection = (socket: Socket, io: Server): void => {
  console.log(`✅ User connected: ${socket.id}`);

  // Join user to their personal room for notifications
  socket.on('join-user-room', (userId: string) => {
    socket.join(`user-${userId}`);
    console.log(`User ${userId} joined their personal room`);
  });

  // Join project room for real-time task updates
  socket.on('join-project', (projectId: string) => {
    socket.join(`project-${projectId}`);
    console.log(`User joined project room: ${projectId}`);
  });

  // Leave project room
  socket.on('leave-project', (projectId: string) => {
    socket.leave(`project-${projectId}`);
    console.log(`User left project room: ${projectId}`);
  });

  // Handle task updates
  socket.on('task-updated', (data: { taskId: string; projectId: string; task: any }) => {
    socket.to(`project-${data.projectId}`).emit('task-updated', {
      taskId: data.taskId,
      task: data.task,
      updatedBy: socket.id
    });
  });

  // Handle task creation
  socket.on('task-created', (data: { projectId: string; task: any }) => {
    socket.to(`project-${data.projectId}`).emit('task-created', {
      task: data.task,
      createdBy: socket.id
    });
  });

  // Handle task deletion
  socket.on('task-deleted', (data: { taskId: string; projectId: string }) => {
    socket.to(`project-${data.projectId}`).emit('task-deleted', {
      taskId: data.taskId,
      deletedBy: socket.id
    });
  });

  // Handle task status change
  socket.on('task-status-changed', (data: { taskId: string; projectId: string; oldStatus: string; newStatus: string }) => {
    socket.to(`project-${data.projectId}`).emit('task-status-changed', {
      taskId: data.taskId,
      oldStatus: data.oldStatus,
      newStatus: data.newStatus,
      updatedBy: socket.id
    });
  });

  // Handle task reordering (drag and drop)
  socket.on('tasks-reordered', (data: { projectId: string; tasks: any[] }) => {
    socket.to(`project-${data.projectId}`).emit('tasks-reordered', {
      tasks: data.tasks,
      reorderedBy: socket.id
    });
  });

  // Handle comments
  socket.on('comment-added', (data: { taskId: string; projectId: string; comment: any }) => {
    socket.to(`project-${data.projectId}`).emit('comment-added', {
      taskId: data.taskId,
      comment: data.comment,
      addedBy: socket.id
    });
  });

  // Handle user typing indicator
  socket.on('typing-start', (data: { taskId: string; projectId: string; userName: string }) => {
    socket.to(`project-${data.projectId}`).emit('user-typing', {
      taskId: data.taskId,
      userName: data.userName,
      userId: socket.id
    });
  });

  socket.on('typing-stop', (data: { taskId: string; projectId: string }) => {
    socket.to(`project-${data.projectId}`).emit('user-stopped-typing', {
      taskId: data.taskId,
      userId: socket.id
    });
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`❌ User disconnected: ${socket.id}`);
  });
};

// Helper function to emit to specific users
export const emitToUser = (io: Server, userId: string, event: string, data: any): void => {
  io.to(`user-${userId}`).emit(event, data);
};

// Helper function to emit to project members
export const emitToProject = (io: Server, projectId: string, event: string, data: any): void => {
  io.to(`project-${projectId}`).emit(event, data);
};
