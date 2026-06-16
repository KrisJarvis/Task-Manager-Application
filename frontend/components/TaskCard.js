'use client';

import React, { useState } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Box from '@mui/material/Box';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import FlagIcon from '@mui/icons-material/Flag';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Button from '@mui/material/Button';
import Link from 'next/link';

export default function TaskCard({ task, onToggleComplete, onDelete }) {
  const [deleteOpen, setDeleteOpen] = useState(false);

  const getPriorityColor = (p) => {
    switch (p) {
      case 'urgent':
        return '#EF4444'; // Red
      case 'high':
        return '#F59E0B'; // Orange
      case 'medium':
        return '#3B82F6'; // Blue
      case 'low':
      default:
        return '#94A3B8'; // Slate
    }
  };

  const getStatusChip = (s) => {
    switch (s) {
      case 'done':
        return <Chip label="Done" color="success" size="small" variant="filled" />;
      case 'in_progress':
        return <Chip label="In Progress" color="info" size="small" variant="outlined" />;
      case 'todo':
      default:
        return <Chip label="To Do" color="warning" size="small" variant="outlined" />;
    }
  };

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'done';

  const formattedDueDate = task.due_date
    ? new Date(task.due_date).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  const handleDeleteOpen = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setDeleteOpen(true);
  };

  const handleDeleteClose = () => {
    setDeleteOpen(false);
  };

  const handleDeleteConfirm = () => {
    setDeleteOpen(false);
    onDelete(task.id);
  };

  const handleToggle = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onToggleComplete(task);
  };

  return (
    <>
      <Link href={`/dashboard/tasks/${task.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
        <Card
          sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'between',
            position: 'relative',
            cursor: 'pointer',
            borderLeft: `6px solid ${getPriorityColor(task.priority)}`,
            transition: 'transform 0.2s, box-shadow 0.2s',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: (theme) =>
                theme.palette.mode === 'dark'
                  ? '0 10px 20px rgba(0,0,0,0.4)'
                  : '0 10px 20px rgba(99, 102, 241, 0.08)',
            },
          }}
          className="animate-fade-in"
        >
          <CardContent className="flex-grow flex flex-col justify-between p-5 pb-2">
            <Box>
              <Box className="flex justify-between items-start gap-2 mb-3">
                {getStatusChip(task.status)}
                <Box className="flex items-center gap-1">
                  <FlagIcon sx={{ fontSize: 16, color: getPriorityColor(task.priority) }} />
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      color: getPriorityColor(task.priority),
                    }}
                  >
                    {task.priority}
                  </Typography>
                </Box>
              </Box>

              <Typography
                variant="h6"
                component="h4"
                sx={{
                  fontWeight: 700,
                  mb: 1.5,
                  color: 'text.primary',
                  textDecoration: task.status === 'done' ? 'line-through' : 'none',
                  opacity: task.status === 'done' ? 0.7 : 1,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {task.title}
              </Typography>

              {task.description && (
                <Typography
                  variant="body2"
                  sx={{
                    color: 'text.secondary',
                    mb: 2,
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {task.description}
                </Typography>
              )}
            </Box>

            {formattedDueDate && (
              <Box className="flex items-center gap-1 mt-auto py-1">
                <CalendarMonthIcon
                  sx={{
                    fontSize: 16,
                    color: isOverdue ? 'error.main' : 'text.secondary',
                  }}
                />
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 600,
                    color: isOverdue ? 'error.main' : 'text.secondary',
                  }}
                >
                  {isOverdue ? `Overdue: ${formattedDueDate}` : `Due: ${formattedDueDate}`}
                </Typography>
              </Box>
            )}
          </CardContent>

          <CardActions className="flex justify-between px-4 pb-4 pt-1">
            <IconButton
              onClick={handleToggle}
              color={task.status === 'done' ? 'success' : 'default'}
              aria-label="Mark task complete"
            >
              {task.status === 'done' ? (
                <CheckCircleIcon sx={{ color: 'success.main' }} />
              ) : (
                <CheckCircleOutlinedIcon />
              )}
            </IconButton>
            
            <IconButton
              onClick={handleDeleteOpen}
              color="error"
              aria-label="Delete task"
              sx={{
                '&:hover': {
                  bgcolor: 'rgba(239, 68, 68, 0.08)',
                },
              }}
            >
              <DeleteOutlinedIcon />
            </IconButton>
          </CardActions>
        </Card>
      </Link>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteOpen}
        onClose={handleDeleteClose}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
        slotProps={{
          paper: {
            sx: { borderRadius: '12px', p: 1 },
          },
        }}
      >
        <DialogTitle id="delete-dialog-title" sx={{ fontWeight: 700 }}>
          Delete Task?
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Are you sure you want to delete "{task.title}"? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteClose} color="inherit">
            Cancel
          </Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained" autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
