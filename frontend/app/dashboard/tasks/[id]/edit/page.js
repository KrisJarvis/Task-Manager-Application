'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import Link from 'next/link';
import { api } from '@/lib/api';
import TaskForm from '@/components/TaskForm';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';

export default function EditTask({ params }) {
  // Use React.use() to unwrap params in Next 15+ compatible way
  const resolvedParams = use(params);
  const { id } = resolvedParams;

  const router = useRouter();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTaskDetail = async () => {
    setLoading(true);
    try {
      const data = await api.get(`/api/tasks/${id}`);
      setTask(data);
    } catch (err) {
      setError(err.message || 'Failed to load task details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTaskDetail();
  }, [id]);

  const handleSubmit = async (payload) => {
    await api.patch(`/api/tasks/${id}`, payload);
    router.push(`/dashboard/tasks/${id}`);
  };

  const handleCancel = () => {
    router.push(`/dashboard/tasks/${id}`);
  };

  if (loading) return <LoadingSpinner variant="detail" />;
  if (error || !task) {
    return (
      <EmptyState
        variant="error"
        title="Failed to Load Task"
        description={error}
        onActionClick={fetchTaskDetail}
        actionText="Try Again"
      />
    );
  }

  return (
    <Box className="animate-fade-in">
      {/* Breadcrumbs */}
      <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb" sx={{ mb: 3 }}>
        <Link href="/dashboard" className="text-sm font-semibold text-text-secondary hover:text-indigo-600 dark:hover:text-indigo-400">
          Dashboard
        </Link>
        <Link href={`/dashboard/tasks/${id}`} className="text-sm font-semibold text-text-secondary hover:text-indigo-600 dark:hover:text-indigo-400">
          Task Detail
        </Link>
        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
          Edit Task
        </Typography>
      </Breadcrumbs>

      <Box className="mb-6">
        <Typography variant="h4" component="h1" sx={{ fontWeight: 800, letterSpacing: '-0.5px', color: 'text.primary' }}>
          Edit Task Details
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Modify the properties of your task.
        </Typography>
      </Box>

      <Paper
        elevation={2}
        sx={{
          p: { xs: 3, sm: 4 },
          borderRadius: '16px',
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <TaskForm
          initialData={task}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          submitText="Update Task"
        />
      </Paper>
    </Box>
  );
}
