'use client';

import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import EditIcon from '@mui/icons-material/Edit';
import LoopIcon from '@mui/icons-material/Loop';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DeleteIcon from '@mui/icons-material/Delete';
import HelpOutlinedIcon from '@mui/icons-material/HelpOutlined';

export default function ActivityLog({ logs = [] }) {
  const getActionDetails = (action) => {
    switch (action) {
      case 'created':
        return {
          icon: <AddCircleIcon sx={{ color: 'success.main' }} />,
          text: 'created this task',
          color: 'success.main',
        };
      case 'updated':
        return {
          icon: <EditIcon sx={{ color: 'info.main' }} />,
          text: 'updated details',
          color: 'info.main',
        };
      case 'status_changed':
        return {
          icon: <LoopIcon sx={{ color: 'warning.main' }} />,
          text: 'changed status',
          color: 'warning.main',
        };
      case 'attachment_added':
        return {
          icon: <AttachFileIcon sx={{ color: 'secondary.main' }} />,
          text: 'added an attachment',
          color: 'secondary.main',
        };
      case 'attachment_removed':
        return {
          icon: <DeleteIcon sx={{ color: 'error.main' }} />,
          text: 'removed an attachment',
          color: 'error.main',
        };
      default:
        return {
          icon: <HelpOutlinedIcon sx={{ color: 'text.secondary' }} />,
          text: 'modified task',
          color: 'text.secondary',
        };
    }
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderChanges = (changes) => {
    if (!changes) return null;
    return (
      <Box sx={{ mt: 1, pl: 2, borderLeft: '2px solid', borderColor: 'divider' }}>
        {Object.entries(changes).map(([field, val]) => {
          if (!val) return null;
          // Format field name
          const label = field.replace('_', ' ');
          
          let oldVal = val.old === null || val.old === undefined ? 'None' : String(val.old);
          let newVal = val.new === null || val.new === undefined ? 'None' : String(val.new);

          // Handle formatting for datetime fields
          if (field === 'due_date') {
            if (val.old) oldVal = new Date(val.old).toLocaleDateString();
            if (val.new) newVal = new Date(val.new).toLocaleDateString();
          }

          return (
            <Typography key={field} variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
              <span className="font-semibold capitalize">{label}</span> changed from{' '}
              <span className="italic">"{oldVal}"</span> to <span className="font-semibold">"{newVal}"</span>
            </Typography>
          );
        })}
      </Box>
    );
  };

  if (logs.length === 0) {
    return (
      <Typography variant="body2" sx={{ color: 'text.secondary', py: 2 }}>
        No activity logged yet.
      </Typography>
    );
  }

  // Sort logs by created_at descending
  const sortedLogs = [...logs].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  return (
    <Box className="flex flex-col gap-4 mt-2">
      {sortedLogs.map((log, index) => {
        const details = getActionDetails(log.action);
        return (
          <Box key={log.id || index} className="flex gap-3 items-start relative pb-4">
            {/* Timeline connector line */}
            {index < sortedLogs.length - 1 && (
              <Box
                sx={{
                  position: 'absolute',
                  left: 11,
                  top: 24,
                  bottom: 0,
                  width: '2px',
                  bgcolor: 'divider',
                  zIndex: 0,
                }}
              />
            )}

            <Box className="flex-shrink-0 z-10" sx={{ mt: '2px' }}>
              {details.icon}
            </Box>

            <Box className="flex-grow">
              <Box className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  User <span className="text-indigo-600 dark:text-indigo-400 font-bold">{details.text}</span>
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {formatTime(log.created_at)}
                </Typography>
              </Box>
              
              {renderChanges(log.changes)}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}
