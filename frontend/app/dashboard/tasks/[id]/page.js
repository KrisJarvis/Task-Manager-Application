'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import FlagIcon from '@mui/icons-material/Flag';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Link from 'next/link';
import { api } from '@/lib/api';
import FileUpload from '@/components/FileUpload';
import ActivityLog from '@/components/ActivityLog';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

export default function TaskDetail({ params }) {
  // Use React.use() to unwrap params in Next 15+ compatible way
  const resolvedParams = use(params);
  const { id } = resolvedParams;

  const router = useRouter();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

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

  const handleStatusToggle = async () => {
    if (!task) return;
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    try {
      const data = await api.patch(`/api/tasks/${id}`, { status: newStatus });
      // Reload details to capture the status change in the activity log timeline!
      await fetchTaskDetail();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteOpen = () => {
    setDeleteOpen(true);
  };

  const handleDeleteClose = () => {
    setDeleteOpen(false);
  };

  const handleDeleteConfirm = async () => {
    setDeleteOpen(false);
    try {
      await api.delete(`/api/tasks/${id}`);
      router.push('/dashboard');
    } catch (err) {
      console.error(err);
      setError('Failed to delete task');
    }
  };

  const handleAttachmentAdded = (newAttachment) => {
    setTask((prev) => ({
      ...prev,
      attachments: [...prev.attachments, newAttachment],
    }));
    // Fetch task detail again to reload activity logs!
    fetchTaskDetail();
  };

  const handleAttachmentRemoved = (attachmentId) => {
    setTask((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((a) => a.id !== attachmentId),
    }));
    // Fetch task detail again to reload activity logs!
    fetchTaskDetail();
  };

  const getPriorityColor = (p) => {
    switch (p) {
      case 'urgent':
        return '#EF4444';
      case 'high':
        return '#F59E0B';
      case 'medium':
        return '#3B82F6';
      case 'low':
      default:
        return '#94A3B8';
    }
  };

  const getStatusChip = (s) => {
    switch (s) {
      case 'done':
        return <Chip label="Done" color="success" variant="filled" />;
      case 'in_progress':
        return <Chip label="In Progress" color="info" variant="outlined" />;
      case 'todo':
      default:
        return <Chip label="To Do" color="warning" variant="outlined" />;
    }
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

  const formattedDueDate = task.due_date
    ? new Date(task.due_date).toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'No due date set';

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'done';

  return (
    <Box className="animate-fade-in">
      {/* Breadcrumbs */}
      <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb" sx={{ mb: 4 }}>
        <Link href="/dashboard" className="text-sm font-semibold text-text-secondary hover:text-indigo-600 dark:hover:text-indigo-400">
          Dashboard
        </Link>
        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
          Task Detail
        </Typography>
      </Breadcrumbs>

      {/* Title & Actions row */}
      <Box className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <Box>
          <Box className="flex items-center gap-3 mb-2">
            {getStatusChip(task.status)}
            <Box className="flex items-center gap-1">
              <FlagIcon sx={{ color: getPriorityColor(task.priority) }} />
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: getPriorityColor(task.priority), textTransform: 'uppercase' }}>
                {task.priority} Priority
              </Typography>
            </Box>
          </Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 800, color: 'text.primary', letterSpacing: '-0.5px' }}>
            {task.title}
          </Typography>
        </Box>

        <Box className="flex gap-2 w-full md:w-auto">
          <Button
            variant="outlined"
            startIcon={task.status === 'done' ? <CheckCircleIcon /> : <CheckCircleOutlinedIcon />}
            color={task.status === 'done' ? 'success' : 'inherit'}
            onClick={handleStatusToggle}
            sx={{ flexGrow: 1 }}
          >
            {task.status === 'done' ? 'Completed' : 'Mark Done'}
          </Button>
          <Button component={Link} href={`/dashboard/tasks/${task.id}/edit`} variant="outlined" color="primary" startIcon={<EditIcon />}>
            Edit
          </Button>
          <Button variant="outlined" color="error" startIcon={<DeleteIcon />} onClick={handleDeleteOpen}>
            Delete
          </Button>
        </Box>
      </Box>

      {/* Content Layout */}
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Box className="flex flex-col gap-4">
            {/* Description Card */}
            <Paper elevation={1} sx={{ p: 4, borderRadius: '16px', border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.secondary', mb: 2 }}>
                Description
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.primary', whiteSpace: 'pre-line', minHeight: 80 }}>
                {task.description || 'No description provided for this task.'}
              </Typography>

              <Box className="flex items-center gap-2 mt-6 p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                <CalendarMonthIcon color={isOverdue ? 'error' : 'action'} />
                <Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontWeight: 600 }}>
                    Due Date
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: isOverdue ? 'error.main' : 'text.primary' }}>
                    {formattedDueDate} {isOverdue && '(Overdue)'}
                  </Typography>
                </Box>
              </Box>
            </Paper>

            {/* File Attachments Card */}
            <Paper elevation={1} sx={{ p: 4, borderRadius: '16px', border: '1px solid', borderColor: 'divider' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', mb: 3 }}>
                Attachments & Documents
              </Typography>
              <FileUpload
                taskId={task.id}
                attachments={task.attachments}
                onAttachmentAdded={handleAttachmentAdded}
                onAttachmentRemoved={handleAttachmentRemoved}
              />
            </Paper>
          </Box>
        </Grid>

        {/* Activity Logs Sidebar */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Paper elevation={1} sx={{ p: 4, borderRadius: '16px', border: '1px solid', borderColor: 'divider', height: '100%' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'text.primary', mb: 3 }}>
              Activity History
            </Typography>
            <ActivityLog logs={task.activity_logs} />
          </Paper>
        </Grid>
      </Grid>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onClose={handleDeleteClose} slotProps={{ paper: { sx: { borderRadius: '12px', p: 1 } } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Delete Task?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this task? All attachments and history logs will be permanently removed.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteClose} color="inherit">
            Cancel
          </Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
