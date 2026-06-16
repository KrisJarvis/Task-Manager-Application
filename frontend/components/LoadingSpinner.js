'use client';

import React from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Grid from '@mui/material/Grid'; // MUI Grid v2 is recommended

export default function LoadingSpinner({ variant = 'cards', count = 3 }) {
  if (variant === 'fullscreen') {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '80vh',
        }}
      >
        <Box className="flex flex-col items-center gap-4">
          <Skeleton variant="circular" width={60} height={60} sx={{ bgcolor: 'primary.light' }} />
          <Skeleton variant="text" width={120} height={24} />
        </Box>
      </Box>
    );
  }

  if (variant === 'detail') {
    return (
      <Box sx={{ width: '100%', mt: 2 }} className="animate-pulse">
        <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2, mb: 2 }} />
        <Skeleton variant="text" height={40} width="60%" sx={{ mb: 1 }} />
        <Skeleton variant="text" height={24} width="40%" sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 2 }} />
      </Box>
    );
  }

  return (
    <Grid container spacing={3}>
      {Array.from(new Array(count)).map((_, idx) => (
        <Grid size={{ xs: 12, md: 6, lg: 4 }} key={idx}>
          <Card sx={{ height: 160 }} className="animate-pulse">
            <CardContent className="h-full flex flex-col justify-between">
              <Box>
                <Box className="flex justify-between items-center mb-2">
                  <Skeleton variant="text" width="60%" height={32} />
                  <Skeleton variant="rounded" width={60} height={24} />
                </Box>
                <Skeleton variant="text" width="90%" height={20} />
                <Skeleton variant="text" width="70%" height={20} />
              </Box>
              <Box className="flex justify-between items-center mt-2">
                <Skeleton variant="text" width="30%" height={20} />
                <Box className="flex gap-1">
                  <Skeleton variant="circular" width={24} height={24} />
                  <Skeleton variant="circular" width={24} height={24} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
