'use client';

import React, { useState, useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Chip from '@mui/material/Chip';
import InputAdornment from '@mui/material/InputAdornment';
import SearchIcon from '@mui/icons-material/Search';
import IconButton from '@mui/material/IconButton';
import SortIcon from '@mui/icons-material/Sort';
import FilterListIcon from '@mui/icons-material/FilterList';
import Typography from '@mui/material/Typography';
import { useDebounce } from '@/hooks/useDebounce';

export default function TaskFilters({ filters, onFilterChange }) {
  const [searchVal, setSearchVal] = useState(filters.search || '');
  const debouncedSearch = useDebounce(searchVal, 300);
  
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    onFilterChange({ search: debouncedSearch });
  }, [debouncedSearch]);

  useEffect(() => {
    setSearchVal(filters.search || '');
  }, [filters.search]);

  const handleStatusChange = (status) => {
    const newStatus = filters.status === status ? '' : status;
    onFilterChange({ status: newStatus, page: 1 });
  };

  const handlePriorityChange = (e) => {
    onFilterChange({ priority: e.target.value, page: 1 });
  };

  const handleSortChange = (e) => {
    onFilterChange({ sort_by: e.target.value, page: 1 });
  };

  const toggleSortOrder = () => {
    const newOrder = filters.sort_order === 'desc' ? 'asc' : 'desc';
    onFilterChange({ sort_order: newOrder });
  };

  const statuses = [
    { label: 'All', value: '' },
    { label: 'To Do', value: 'todo' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'Done', value: 'done' },
  ];

  return (
    <Box
      sx={{
        p: 3,
        mb: 4,
        borderRadius: '16px',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
      }}
      className="animate-fade-in"
    >
      <Box className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <TextField
          id="search-tasks"
          placeholder="Search tasks by title..."
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          sx={{ width: { xs: '100%', md: '40%' } }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            },
          }}
        />

        <Box className="flex gap-2 items-center w-full md:w-auto justify-end">
          <TextField
            select
            id="priority-filter"
            label="Priority Filter"
            value={filters.priority || ''}
            onChange={handlePriorityChange}
            sx={{ minWidth: 140 }}
            size="small"
          >
            <MenuItem value="">Any Priority</MenuItem>
            <MenuItem value="low">Low</MenuItem>
            <MenuItem value="medium">Medium</MenuItem>
            <MenuItem value="high">High</MenuItem>
            <MenuItem value="urgent">Urgent</MenuItem>
          </TextField>

          <TextField
            select
            id="sort-by-select"
            label="Sort By"
            value={filters.sort_by || 'created_at'}
            onChange={handleSortChange}
            sx={{ minWidth: 150 }}
            size="small"
          >
            <MenuItem value="created_at">Created Date</MenuItem>
            <MenuItem value="due_date">Due Date</MenuItem>
            <MenuItem value="priority">Priority</MenuItem>
            <MenuItem value="title">Title</MenuItem>
          </TextField>

          <IconButton
            onClick={toggleSortOrder}
            color="primary"
            title={filters.sort_order === 'desc' ? 'Sorting Descending' : 'Sorting Ascending'}
            sx={{
              transform: filters.sort_order === 'asc' ? 'scaleY(-1)' : 'none',
              transition: 'transform 0.2s',
            }}
          >
            <SortIcon />
          </IconButton>
        </Box>
      </Box>

      <Box className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <Typography
          variant="body2"
          sx={{
            fontWeight: 700,
            color: 'text.secondary',
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            mr: 1,
          }}
        >
          <FilterListIcon fontSize="small" /> Status:
        </Typography>
        <Box className="flex flex-wrap gap-2">
          {statuses.map((s) => {
            const isActive = (filters.status || '') === s.value;
            return (
              <Chip
                key={s.label}
                label={s.label}
                clickable
                color={isActive ? 'primary' : 'default'}
                variant={isActive ? 'filled' : 'outlined'}
                onClick={() => handleStatusChange(s.value)}
                sx={{
                  fontWeight: isActive ? 700 : 500,
                  px: 1,
                }}
              />
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}
