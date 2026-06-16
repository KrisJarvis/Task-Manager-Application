'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import Avatar from '@mui/material/Avatar';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ListAltIcon from '@mui/icons-material/ListAlt';
import { useAuth } from '@/contexts/AuthContext';
import { useTasks } from '@/hooks/useTasks';
import { api } from '@/lib/api';
import TaskFilters from '@/components/TaskFilters';
import TaskCard from '@/components/TaskCard';
import Pagination from '@/components/Pagination';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';

export default function AdminPanel() {
  const { user } = useAuth();
  const router = useRouter();

  // Redirect if not admin
  useEffect(() => {
    if (user && user.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [user, router]);

  const [activeTab, setActiveTab] = useState(0);
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState(null);

  // Stats
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
  });

  const {
    tasks,
    loading: tasksLoading,
    error: tasksError,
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
    page_size: 6,
  });

  // Fetch admin tasks when filters change
  useEffect(() => {
    if (user?.role === 'admin') {
      fetchTasks(filters, true); // True flag signals admin endpoint fetch
    }
  }, [filters, fetchTasks, user]);

  const fetchUsers = async () => {
    setUsersLoading(true);
    setUsersError(null);
    try {
      const data = await api.get('/api/admin/users');
      setUsers(data);
      
      // Calculate stats
      const totalU = data.length;
      setStats((prev) => ({
        ...prev,
        totalUsers: totalU,
      }));
    } catch (err) {
      setUsersError(err.message || 'Failed to load users');
    } finally {
      setUsersLoading(false);
    }
  };

  const fetchAdminStats = async () => {
    try {
      const statsData = await api.get('/api/admin/stats');
      setStats((prev) => ({
        ...prev,
        totalTasks: statsData.totalTasks,
        completedTasks: statsData.completedTasks,
        pendingTasks: statsData.pendingTasks,
      }));
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchUsers();
      fetchAdminStats();
    }
  }, [user]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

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

  if (!user || user.role !== 'admin') {
    return <LoadingSpinner variant="fullscreen" />;
  }

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: <SupervisorAccountIcon sx={{ fontSize: 32, color: 'primary.main' }} />,
      color: 'rgba(99, 102, 241, 0.08)',
    },
    {
      title: 'Total Tasks',
      value: stats.totalTasks,
      icon: <AssignmentIcon sx={{ fontSize: 32, color: 'secondary.main' }} />,
      color: 'rgba(6, 182, 212, 0.08)',
    },
    {
      title: 'Completed Tasks',
      value: stats.completedTasks,
      icon: <CheckCircleIcon sx={{ fontSize: 32, color: 'success.main' }} />,
      color: 'rgba(16, 185, 129, 0.08)',
    },
    {
      title: 'Pending Tasks',
      value: stats.pendingTasks,
      icon: <ListAltIcon sx={{ fontSize: 32, color: 'warning.main' }} />,
      color: 'rgba(245, 158, 11, 0.08)',
    },
  ];

  return (
    <Box className="animate-fade-in">
      <Box className="mb-6">
        <Typography
          variant="h4"
          component="h1"
          sx={{ fontWeight: 800, letterSpacing: '-0.5px', color: 'text.primary' }}
        >
          Admin Management Panel
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Global overview of all registered users and task statuses.
        </Typography>
      </Box>

      {/* Stats Cards Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((card, idx) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={idx}>
            <Card
              sx={{
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <CardContent className="flex items-center justify-between p-5">
                <Box>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600, mb: 1 }}>
                    {card.title}
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: 'text.primary' }}>
                    {card.value}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: card.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {card.icon}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Tabs Menu */}
      <Paper
        elevation={0}
        sx={{
          mb: 3,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'transparent',
        }}
      >
        <Tabs value={activeTab} onChange={handleTabChange} textColor="primary" indicatorColor="primary">
          <Tab
            label="All Tasks"
            sx={{ fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif' }}
          />
          <Tab
            label="All Users"
            sx={{ fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif' }}
          />
        </Tabs>
      </Paper>

      {/* Tab 1: Tasks CRUD */}
      {activeTab === 0 && (
        <Box>
          <TaskFilters filters={filters} onFilterChange={handleFilterChange} />
          
          <Box sx={{ mt: 4 }}>
            {tasksLoading ? (
              <LoadingSpinner variant="cards" count={6} />
            ) : tasksError ? (
              <EmptyState variant="error" onActionClick={() => fetchTasks(filters, true)} />
            ) : tasks.length === 0 ? (
              <EmptyState variant="search" />
            ) : (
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
            )}
          </Box>
        </Box>
      )}

      {/* Tab 2: Users Table */}
      {activeTab === 1 && (
        <Box>
          {usersLoading ? (
            <LoadingSpinner variant="detail" />
          ) : usersError ? (
            <EmptyState variant="error" onActionClick={fetchUsers} />
          ) : users.length === 0 ? (
            <EmptyState variant="empty" title="No Users Registered" />
          ) : (
            <TableContainer
              component={Paper}
              sx={{
                borderRadius: '16px',
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: 'none',
              }}
            >
              <Table aria-label="users table">
                <TableHead sx={{ bgcolor: 'action.hover' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>User</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Joined Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                      <TableCell>
                        <Box className="flex items-center gap-3">
                          <Avatar sx={{ bgcolor: 'primary.light', width: 32, height: 32 }}>
                            {u.full_name?.charAt(0).toUpperCase()}
                          </Avatar>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {u.full_name}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell>
                        <Chip
                          label={u.role.toUpperCase()}
                          color={u.role === 'admin' ? 'error' : 'default'}
                          size="small"
                          sx={{ fontWeight: 700, fontSize: '10px' }}
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={u.is_active ? 'Active' : 'Inactive'}
                          color={u.is_active ? 'success' : 'error'}
                          size="small"
                          variant="outlined"
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell>
                        {new Date(u.created_at).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      )}
    </Box>
  );
}
