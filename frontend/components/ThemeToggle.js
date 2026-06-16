'use client';

import React from 'react';
import IconButton from '@mui/material/IconButton';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import { useAppTheme } from '@/contexts/ThemeContext';

export default function ThemeToggle() {
  const { mode, toggleTheme } = useAppTheme();

  return (
    <IconButton
      onClick={toggleTheme}
      color="inherit"
      sx={{
        transition: 'transform 0.4s ease',
        '&:hover': {
          transform: 'rotate(45deg)',
        },
      }}
      aria-label="Toggle theme"
    >
      {mode === 'dark' ? (
        <LightModeIcon sx={{ color: '#FCD34D' }} />
      ) : (
        <DarkModeIcon sx={{ color: '#F1F5F9' }} />
      )}
    </IconButton>
  );
}
