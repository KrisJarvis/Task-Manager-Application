'use client';

import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import AddIcon from '@mui/icons-material/Add';
import Link from 'next/link';
import { useTasks } from '@/hooks/useTasks';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useAuth } from '@/contexts/AuthContext';
import TaskFilters from '@/components/TaskFilters';
import TaskCard from '@/components/TaskCard';
import Pagination from '@/components/Pagination';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';

export default function Dashboard() {
  const { token } = useAuth();
  const {
    tasks,
    loading,
    error,
    pagination,
    fetchTasks,
    toggleComplete,
    deleteTask,
  } = useTasks();

  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    search: '',
    sort_by: 'created_at',
    sort_order: 'desc',
    page: 1,
    page_size: 9,
  });

  useEffect(() => {
    fetchTasks(filters);
  }, [filters, fetchTasks]);

  useWebSocket(token, (message) => {
    fetchTasks(filters);
  });

  const handleFilterChange = (newFilters) => {
    setFilters((prev) => ({
      ...prev,
      ...newFilters,
    }));
  };

  const handlePageChange = (newPage) => {
    setFilters((prev) => ({
      ...prev,
      page: newPage,
    }));
  };

  const renderContent = () => {
    if (loading) {
      return <LoadingSpinner variant="cards" count={6} />;
    }

    if (error) {
      return (
        <EmptyState
          variant="error"
          onActionClick={() => fetchTasks(filters)}
          actionText="Retry"
        />
      );
    }

    if (tasks.length === 0) {
      const isFiltered =
        filters.status || filters.priority || filters.search;
      return (
        <EmptyState
          variant={isFiltered ? 'search' : 'empty'}
          actionText={isFiltered ? null : 'Create First Task'}
        />
      );
    }

    return (
      <>
        <Grid container spacing={3}>
          {tasks.map((task) => (
            <Grid size={{ xs: 12, md: 6, lg: 4 }} key={task.id}>
              <TaskCard
                task={task}
                onToggleComplete={toggleComplete}
                onDelete={deleteTask}
              />
            </Grid>
          ))}
        </Grid>

        <Pagination
          count={pagination.totalPages}
          page={pagination.page}
          onChange={handlePageChange}
          totalItems={pagination.total}
          pageSize={pagination.pageSize}
        />
      </>
    );
  };

  return (
    <Box className="animate-fade-in">
      <Box className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <Box>
          <Typography
            variant="h4"
            component="h1"
            sx={{ fontWeight: 800, letterSpacing: '-0.5px', color: 'text.primary' }}
          >
            My Tasks
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Organize and check off your daily assignments.
          </Typography>
        </Box>
        <Button
          component={Link}
          href="/dashboard/tasks/new"
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          sx={{
            background: 'var(--gradient-primary)',
            boxShadow: '0 4px 14px 0 rgba(99, 102, 241, 0.3)',
            py: 1.2,
            px: 3,
          }}
        >
          Create Task
        </Button>
      </Box>

      <TaskFilters filters={filters} onFilterChange={handleFilterChange} />

      <Box sx={{ mt: 4 }}>{renderContent()}</Box>
    </Box>
  );
}
