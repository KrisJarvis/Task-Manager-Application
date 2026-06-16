'use client';

import React from 'react';
import Drawer from '@mui/material/Drawer';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Divider from '@mui/material/Divider';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AddTaskIcon from '@mui/icons-material/AddTask';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

const drawerWidth = 260;

export default function Sidebar({ mobileOpen, onDrawerToggle }) {
  const pathname = usePathname();
  const { user } = useAuth();

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    { text: 'New Task', icon: <AddTaskIcon />, path: '/dashboard/tasks/new' },
  ];

  if (user?.role === 'admin') {
    menuItems.push({
      text: 'Admin Panel',
      icon: <AdminPanelSettingsIcon />,
      path: '/dashboard/admin',
    });
  }

  const drawerContent = (
    <Box className="h-full flex flex-col justify-between">
      <Box>
        <Toolbar sx={{ display: { xs: 'none', md: 'flex' } }} />
        <List sx={{ px: 2, py: 3 }}>
          {menuItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
                <ListItemButton
                  component={Link}
                  href={item.path}
                  selected={isActive}
                  sx={{
                    borderRadius: '8px',
                    py: 1.5,
                    px: 2,
                    color: isActive ? 'primary.main' : 'text.secondary',
                    bgcolor: isActive ? 'rgba(99, 102, 241, 0.08)' : 'transparent',
                    '&:hover': {
                      bgcolor: isActive ? 'rgba(99, 102, 241, 0.12)' : 'action.hover',
                      color: isActive ? 'primary.main' : 'text.primary',
                      '& .MuiListItemIcon-root': {
                        color: isActive ? 'primary.main' : 'text.primary',
                      },
                    },
                    '&.Mui-selected': {
                      bgcolor: isActive ? 'rgba(99, 102, 241, 0.08)' : 'transparent',
                      color: 'primary.main',
                      '&:hover': {
                        bgcolor: 'rgba(99, 102, 241, 0.12)',
                      },
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 40,
                      color: isActive ? 'primary.main' : 'text.secondary',
                      transition: 'color 0.2s',
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Typography
                        sx={{
                          fontWeight: isActive ? 700 : 500,
                          fontSize: '15px',
                          fontFamily: '"Plus Jakarta Sans", sans-serif',
                        }}
                      >
                        {item.text}
                      </Typography>
                    }
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      <Box sx={{ p: 3 }}>
        <Divider sx={{ mb: 2 }} />
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', textAlign: 'center' }}>
          &copy; 2026 TaskFlow App.
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      aria-label="mailbox folders"
    >
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onDrawerToggle}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            borderRight: '1px solid',
            borderColor: 'divider',
            background: (theme) =>
              theme.palette.mode === 'dark'
                ? 'rgba(30, 41, 59, 0.95)'
                : 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
          },
        }}
      >
        <Toolbar className="flex items-center justify-between px-4">
          <Typography variant="h6" sx={{ fontWeight: 800, color: 'primary.main' }}>
            TaskFlow
          </Typography>
        </Toolbar>
        <Divider />
        {drawerContent}
      </Drawer>

      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
            borderRight: '1px solid',
            borderColor: 'divider',
            background: (theme) =>
              theme.palette.mode === 'dark'
                ? 'rgba(15, 23, 42, 0.6)'
                : 'rgba(255, 255, 255, 0.6)',
            backdropFilter: 'blur(10px)',
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
}
