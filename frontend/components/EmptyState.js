'use client';

import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import AddIcon from '@mui/icons-material/Add';
import InboxIcon from '@mui/icons-material/Inbox';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import ErrorOutlinedIcon from '@mui/icons-material/ErrorOutlined';
import Link from 'next/link';

export default function EmptyState({ variant = 'empty', onActionClick, actionText, title, description }) {
  let icon = <InboxIcon sx={{ fontSize: 72, color: 'text.secondary', opacity: 0.6 }} />;
  let defaultTitle = 'No Tasks Yet';
  let defaultDescription = 'Create your first task to get started with managing your workflow.';

  if (variant === 'search') {
    icon = <SearchOffIcon sx={{ fontSize: 72, color: 'text.secondary', opacity: 0.6 }} />;
    defaultTitle = 'No Results Found';
    defaultDescription = "We couldn't find any tasks matching your filters or search query.";
  } else if (variant === 'error') {
    icon = <ErrorOutlinedIcon sx={{ fontSize: 72, color: 'error.main', opacity: 0.8 }} />;
    defaultTitle = 'Something Went Wrong';
    defaultDescription = 'There was an error loading the tasks. Please try again.';
  }

  const finalTitle = title || defaultTitle;
  const finalDescription = description || defaultDescription;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 6,
        textAlign: 'center',
        borderRadius: '12px',
        bgcolor: 'background.paper',
        border: '1px dashed',
        borderColor: 'divider',
        minHeight: 300,
        mt: 2,
      }}
      className="animate-fade-in"
    >
      <Box className="mb-4">{icon}</Box>
      <Typography variant="h5" component="h3" sx={{ fontWeight: 600, mb: 1, color: 'text.primary' }}>
        {finalTitle}
      </Typography>
      <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 400, mb: 3 }}>
        {finalDescription}
      </Typography>

      {variant === 'empty' && (
        <Button component={Link} href="/dashboard/tasks/new" variant="contained" color="primary" startIcon={<AddIcon />}>
          {actionText || 'Create First Task'}
        </Button>
      )}

      {variant === 'error' && onActionClick && (
        <Button variant="outlined" color="primary" onClick={onActionClick}>
          {actionText || 'Try Again'}
        </Button>
      )}
    </Box>
  );
}
