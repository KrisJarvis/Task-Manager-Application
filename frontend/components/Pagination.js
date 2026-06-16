'use client';

import React from 'react';
import Box from '@mui/material/Box';
import MuiPagination from '@mui/material/Pagination';
import Typography from '@mui/material/Typography';

export default function Pagination({ count, page, onChange, totalItems, pageSize }) {
  if (count <= 1 && totalItems <= pageSize) return null;

  const startIdx = (page - 1) * pageSize + 1;
  const endIdx = Math.min(page * pageSize, totalItems);

  return (
    <Box className="flex flex-col sm:flex-row gap-4 items-center justify-between mt-6 p-4 bg-background-paper rounded-xl border border-divider">
      <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
        {totalItems > 0 ? (
          <>
            Showing <strong className="text-text-primary">{startIdx}</strong> to{' '}
            <strong className="text-text-primary">{endIdx}</strong> of{' '}
            <strong className="text-text-primary">{totalItems}</strong> tasks
          </>
        ) : (
          'No tasks to display'
        )}
      </Typography>

      {count > 1 && (
        <MuiPagination
          count={count}
          page={page}
          onChange={(e, p) => onChange(p)}
          color="primary"
          shape="rounded"
          sx={{
            '& .MuiPaginationItem-root': {
              fontWeight: 600,
            },
          }}
        />
      )}
    </Box>
  );
}
