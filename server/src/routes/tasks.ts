import express, { Request, Response } from 'express';
import { body, validationResult, param } from 'express-validator';
import { db } from '../config/database';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';

const router = express.Router();

// Get all tasks for a user
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { project_id, status } = req.query;
    let query = `
      SELECT t.*, p.name as project_name, p.color as project_color 
      FROM tasks t 
      LEFT JOIN projects p ON t.project_id = p.id 
      WHERE t.user_id = ?
    `;
    const params: any[] = [req.user!.id];

    if (project_id) {
      query += ' AND t.project_id = ?';
      params.push(project_id);
    }

    if (status) {
      query += ' AND t.status = ?';
      params.push(status);
    }

    query += ' ORDER BY t.position ASC, t.created_at DESC';

    const [rows] = await db.execute(query, params) as any;
    res.json({ tasks: rows });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get single task
router.get('/:id', [
  param('id').isInt({ min: 1 }),
  authenticateToken
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const [rows] = await db.execute(
      `SELECT t.*, p.name as project_name, p.color as project_color 
       FROM tasks t 
       LEFT JOIN projects p ON t.project_id = p.id 
       WHERE t.id = ? AND t.user_id = ?`,
      [req.params.id, req.user!.id]
    ) as any;

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ task: rows[0] });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create task
router.post('/', [
  body('title').isLength({ min: 1, max: 255 }).trim(),
  body('description').optional().isLength({ max: 2000 }).trim(),
  body('status').optional().isIn(['todo', 'in-progress', 'review', 'done']),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('project_id').optional().isInt({ min: 1 }),
  body('due_date').optional().isISO8601(),
  body('position').optional().isInt({ min: 0 }),
  authenticateToken
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      status = 'todo',
      priority = 'medium',
      project_id,
      due_date,
      position = 0
    } = req.body;

    // If project_id is provided, verify it belongs to the user
    if (project_id) {
      const [projectRows] = await db.execute(
        'SELECT id FROM projects WHERE id = ? AND user_id = ?',
        [project_id, req.user!.id]
      ) as any;

      if (projectRows.length === 0) {
        return res.status(404).json({ message: 'Project not found' });
      }
    }

    const [result] = await db.execute(
      `INSERT INTO tasks (title, description, status, priority, project_id, user_id, due_date, position) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, status, priority, project_id || null, req.user!.id, due_date || null, position]
    ) as any;

    // Get the created task with project info
    const [taskRows] = await db.execute(
      `SELECT t.*, p.name as project_name, p.color as project_color 
       FROM tasks t 
       LEFT JOIN projects p ON t.project_id = p.id 
       WHERE t.id = ?`,
      [result.insertId]
    ) as any;

    res.status(201).json({
      message: 'Task created successfully',
      task: taskRows[0]
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update task
router.put('/:id', [
  param('id').isInt({ min: 1 }),
  body('title').optional().isLength({ min: 1, max: 255 }).trim(),
  body('description').optional().isLength({ max: 2000 }).trim(),
  body('status').optional().isIn(['todo', 'in-progress', 'review', 'done']),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('project_id').optional().isInt({ min: 1 }),
  body('due_date').optional().isISO8601(),
  body('position').optional().isInt({ min: 0 }),
  authenticateToken
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const taskId = req.params.id;
    const updates = req.body;

    // Verify task belongs to user
    const [taskRows] = await db.execute(
      'SELECT id, project_id FROM tasks WHERE id = ? AND user_id = ?',
      [taskId, req.user!.id]
    ) as any;

    if (taskRows.length === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // If project_id is being updated, verify it belongs to the user
    if (updates.project_id) {
      const [projectRows] = await db.execute(
        'SELECT id FROM projects WHERE id = ? AND user_id = ?',
        [updates.project_id, req.user!.id]
      ) as any;

      if (projectRows.length === 0) {
        return res.status(404).json({ message: 'Project not found' });
      }
    }

    // Build update query dynamically
    const updateFields = [];
    const updateValues = [];
    
    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined) {
        updateFields.push(`${key} = ?`);
        updateValues.push(value);
      }
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    updateFields.push('updated_at = CURRENT_TIMESTAMP');
    updateValues.push(taskId);

    await db.execute(
      `UPDATE tasks SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated task with project info
    const [updatedRows] = await db.execute(
      `SELECT t.*, p.name as project_name, p.color as project_color 
       FROM tasks t 
       LEFT JOIN projects p ON t.project_id = p.id 
       WHERE t.id = ?`,
      [taskId]
    ) as any;

    res.json({
      message: 'Task updated successfully',
      task: updatedRows[0]
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete task
router.delete('/:id', [
  param('id').isInt({ min: 1 }),
  authenticateToken
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const [result] = await db.execute(
      'DELETE FROM tasks WHERE id = ? AND user_id = ?',
      [req.params.id, req.user!.id]
    ) as any;

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update task positions (for drag and drop)
router.patch('/reorder', [
  body('tasks').isArray(),
  body('tasks.*.id').isInt({ min: 1 }),
  body('tasks.*.position').isInt({ min: 0 }),
  authenticateToken
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { tasks } = req.body;

    // Start transaction
    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
      for (const task of tasks) {
        await connection.execute(
          'UPDATE tasks SET position = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
          [task.position, task.id, req.user!.id]
        );
      }

      await connection.commit();
      res.json({ message: 'Tasks reordered successfully' });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Reorder tasks error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
