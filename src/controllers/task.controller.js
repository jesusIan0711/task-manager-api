const db = require('../models/database');

// Crear una tarea
const createTask = async (req, res) => {
  const { title, description, status } = req.body;
  const userId = req.userId;

  if (!title) {
    return res.status(400).json({ error: 'El título es obligatorio' });
  }

  try {
    const result = await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO tasks (title, description, status, user_id) VALUES (?, ?, ?, ?)',
        [title, description, status || 'pendiente', userId],
        function(err) {
          if (err) reject(err);
          resolve(this.lastID);
        }
      );
    });

    res.status(201).json({
      message: 'Tarea creada exitosamente',
      taskId: result
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al crear la tarea' });
  }
};

// Obtener todas las tareas del usuario
const getTasks = async (req, res) => {
  const userId = req.userId;
  const { status, limit = 10, page = 1 } = req.query;
  const offset = (page - 1) * limit;

  try {
    let query = 'SELECT * FROM tasks WHERE user_id = ?';
    const params = [userId];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const tasks = await new Promise((resolve, reject) => {
      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        resolve(rows);
      });
    });

    res.json({ tasks, page: parseInt(page), limit: parseInt(limit) });
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener las tareas' });
  }
};

// Obtener una tarea por ID
const getTaskById = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const task = await new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
        [id, userId],
        (err, row) => {
          if (err) reject(err);
          resolve(row);
        }
      );
    });

    if (!task) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener la tarea' });
  }
};

// Actualizar una tarea
const updateTask = async (req, res) => {
  const { id } = req.params;
  const { title, description, status } = req.body;
  const userId = req.userId;

  try {
    const existingTask = await new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
        [id, userId],
        (err, row) => {
          if (err) reject(err);
          resolve(row);
        }
      );
    });

    if (!existingTask) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    const updates = [];
    const values = [];

    if (title !== undefined) {
      updates.push('title = ?');
      values.push(title);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description);
    }
    if (status !== undefined) {
      updates.push('status = ?');
      values.push(status);
    }
    updates.push('updated_at = CURRENT_TIMESTAMP');

    if (updates.length === 1) {
      return res.status(400).json({ error: 'No hay campos para actualizar' });
    }

    values.push(id, userId);

    await new Promise((resolve, reject) => {
      db.run(
        `UPDATE tasks SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`,
        values,
        function(err) {
          if (err) reject(err);
          resolve();
        }
      );
    });

    res.json({ message: 'Tarea actualizada exitosamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar la tarea' });
  }
};

// Eliminar una tarea
const deleteTask = async (req, res) => {
  const { id } = req.params;
  const userId = req.userId;

  try {
    const result = await new Promise((resolve, reject) => {
      db.run(
        'DELETE FROM tasks WHERE id = ? AND user_id = ?',
        [id, userId],
        function(err) {
          if (err) reject(err);
          resolve(this.changes);
        }
      );
    });

    if (result === 0) {
      return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    res.json({ message: 'Tarea eliminada exitosamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar la tarea' });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask
};
