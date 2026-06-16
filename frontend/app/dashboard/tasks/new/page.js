'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import Link from 'next/link';
import { useTasks } from '@/hooks/useTasks';
import TaskForm from '@/components/TaskForm';

export default function NewTask() {
  const { createTask } = useTasks();
  const router = useRouter();

  const handleSubmit = async (payload) => {
    await createTask(payload);
    router.push('/dashboard');
  };

  const handleCancel = () => {
    router.push('/dashboard');
  };

  return (
    <Box className="animate-fade-in">
      {/* Breadcrumbs navigation */}
      <Breadcrumbs
        separator={<NavigateNextIcon fontSize="small" />}
        aria-label="breadcrumb"
        sx={{ mb: 3 }}
      >
        <Link href="/dashboard" className="text-sm font-semibold text-text-secondary hover:text-indigo-600 dark:hover:text-indigo-400">
          Dashboard
        </Link>
        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
          New Task
        </Typography>
      </Breadcrumbs>

      <Box className="mb-6">
        <Typography
          variant="h4"
          component="h1"
          sx={{ fontWeight: 800, letterSpacing: '-0.5px', color: 'text.primary' }}
        >
          Create New Task
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Set up a new workflow activity to track.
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
        <TaskForm onSubmit={handleSubmit} onCancel={handleCancel} submitText="Create Task" />
      </Paper>
    </Box>
  );
}
