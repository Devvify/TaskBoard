import express, { Request, Response } from 'express';
import { body, validationResult, param } from 'express-validator';
import { db } from '../config/database';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';

const router = express.Router();

// Get all projects for a user
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const [rows] = await db.execute(
      `SELECT p.*, 
       COUNT(t.id) as task_count,
       SUM(CASE WHEN t.status = 'done' THEN 1 ELSE 0 END) as completed_tasks
       FROM projects p 
       LEFT JOIN tasks t ON p.id = t.project_id 
       WHERE p.user_id = ? 
       GROUP BY p.id 
       ORDER BY p.created_at DESC`,
      [req.user!.id]
    ) as any;

    res.json({ projects: rows });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get single project with tasks
router.get('/:id', [
  param('id').isInt({ min: 1 }),
  authenticateToken
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Get project
    const [projectRows] = await db.execute(
      'SELECT * FROM projects WHERE id = ? AND user_id = ?',
      [req.params.id, req.user!.id]
    ) as any;

    if (projectRows.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Get project tasks
    const [taskRows] = await db.execute(
      'SELECT * FROM tasks WHERE project_id = ? ORDER BY position ASC, created_at DESC',
      [req.params.id]
    ) as any;

    // Group tasks by status
    const tasksByStatus = {
      todo: taskRows.filter((task: any) => task.status === 'todo'),
      'in-progress': taskRows.filter((task: any) => task.status === 'in-progress'),
      review: taskRows.filter((task: any) => task.status === 'review'),
      done: taskRows.filter((task: any) => task.status === 'done')
    };

    res.json({
      project: projectRows[0],
      tasks: taskRows,
      tasksByStatus
    });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create project
router.post('/', [
  body('name').isLength({ min: 1, max: 255 }).trim(),
  body('description').optional().isLength({ max: 2000 }).trim(),
  body('color').optional().isHexColor(),
  authenticateToken
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      name,
      description,
      color = '#2196F3'
    } = req.body;

    const [result] = await db.execute(
      'INSERT INTO projects (name, description, color, user_id) VALUES (?, ?, ?, ?)',
      [name, description, color, req.user!.id]
    ) as any;

    // Get the created project
    const [projectRows] = await db.execute(
      'SELECT * FROM projects WHERE id = ?',
      [result.insertId]
    ) as any;

    res.status(201).json({
      message: 'Project created successfully',
      project: projectRows[0]
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update project
router.put('/:id', [
  param('id').isInt({ min: 1 }),
  body('name').optional().isLength({ min: 1, max: 255 }).trim(),
  body('description').optional().isLength({ max: 2000 }).trim(),
  body('color').optional().isHexColor(),
  authenticateToken
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const projectId = req.params.id;
    const updates = req.body;

    // Verify project belongs to user
    const [projectRows] = await db.execute(
      'SELECT id FROM projects WHERE id = ? AND user_id = ?',
      [projectId, req.user!.id]
    ) as any;

    if (projectRows.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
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
    updateValues.push(projectId);

    await db.execute(
      `UPDATE projects SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Get updated project
    const [updatedRows] = await db.execute(
      'SELECT * FROM projects WHERE id = ?',
      [projectId]
    ) as any;

    res.json({
      message: 'Project updated successfully',
      project: updatedRows[0]
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete project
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
      'DELETE FROM projects WHERE id = ? AND user_id = ?',
      [req.params.id, req.user!.id]
    ) as any;

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get project analytics
router.get('/:id/analytics', [
  param('id').isInt({ min: 1 }),
  authenticateToken
], async (req: AuthenticatedRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Verify project belongs to user
    const [projectRows] = await db.execute(
      'SELECT id, name FROM projects WHERE id = ? AND user_id = ?',
      [req.params.id, req.user!.id]
    ) as any;

    if (projectRows.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Get task analytics
    const [taskStats] = await db.execute(
      `SELECT 
        status,
        priority,
        COUNT(*) as count,
        AVG(DATEDIFF(COALESCE(updated_at, CURRENT_DATE), created_at)) as avg_days_in_status
       FROM tasks 
       WHERE project_id = ? 
       GROUP BY status, priority`,
      [req.params.id]
    ) as any;

    // Get completion trend (last 30 days)
    const [completionTrend] = await db.execute(
      `SELECT 
        DATE(updated_at) as date,
        COUNT(*) as completed_tasks
       FROM tasks 
       WHERE project_id = ? 
       AND status = 'done' 
       AND updated_at >= DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY)
       GROUP BY DATE(updated_at)
       ORDER BY date`,
      [req.params.id]
    ) as any;

    res.json({
      project: projectRows[0],
      taskStats,
      completionTrend
    });
  } catch (error) {
    console.error('Get project analytics error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

export default router;
