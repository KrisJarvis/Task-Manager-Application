import { useState, useCallback } from 'react';
import { api } from '@/lib/api';

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pageSize: 10, totalPages: 0 });

  const fetchTasks = useCallback(async (filters = {}, isAdmin = false) => {
    setLoading(true);
    setError(null);
    try {
      const endpoint = isAdmin ? '/api/admin/tasks' : '/api/tasks';
      const data = await api.get(endpoint, filters);
      setTasks(data.items);
      setPagination({
        total: data.total,
        page: data.page,
        pageSize: data.page_size,
        totalPages: data.total_pages,
      });
    } catch (err) {
      setError(err.message || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  const createTask = async (taskData) => {
    setError(null);
    try {
      const data = await api.post('/api/tasks', taskData);
      setTasks((prev) => [data, ...prev]);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to create task');
      throw err;
    }
  };

  const updateTask = async (taskId, updateData) => {
    setError(null);
    const previousTasks = [...tasks];
    
    // Optimistic UI update
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, ...updateData } : task))
    );

    try {
      const data = await api.patch(`/api/tasks/${taskId}`, updateData);
      // Update with exact response from server
      setTasks((prev) =>
        prev.map((task) => (task.id === taskId ? data : task))
      );
      return data;
    } catch (err) {
      // Rollback
      setTasks(previousTasks);
      setError(err.message || 'Failed to update task');
      throw err;
    }
  };

  const deleteTask = async (taskId) => {
    setError(null);
    const previousTasks = [...tasks];

    // Optimistic UI update
    setTasks((prev) => prev.filter((task) => task.id !== taskId));

    try {
      await api.delete(`/api/tasks/${taskId}`);
    } catch (err) {
      // Rollback
      setTasks(previousTasks);
      setError(err.message || 'Failed to delete task');
      throw err;
    }
  };

  const toggleComplete = async (task) => {
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    return updateTask(task.id, { status: newStatus });
  };

  return {
    tasks,
    loading,
    error,
    pagination,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleComplete,
    setTasks,
  };
}
