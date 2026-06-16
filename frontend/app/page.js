'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SyncIcon from '@mui/icons-material/Sync';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import HistoryIcon from '@mui/icons-material/History';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import SecurityIcon from '@mui/icons-material/Security';
import DoubleArrowIcon from '@mui/icons-material/DoubleArrow';

import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || isAuthenticated) {
    return <LoadingSpinner variant="fullscreen" />;
  }

  const features = [
    {
      icon: <SyncIcon sx={{ fontSize: 32, color: '#6366F1' }} />,
      title: 'Real-Time Sync',
      description: 'Experience instant updates across devices powered by a native WebSocket channel.',
    },
    {
      icon: <AttachFileIcon sx={{ fontSize: 32, color: '#10B981' }} />,
      title: 'Document Attachments',
      description: 'Upload files and documents directly to tasks. Track resources in one place.',
    },
    {
      icon: <HistoryIcon sx={{ fontSize: 32, color: '#F59E0B' }} />,
      title: 'Activity Timeline',
      description: 'Gain full visibility with an audit history tracking every status and priority change.',
    },
    {
      icon: <DarkModeIcon sx={{ fontSize: 32, color: '#EC4899' }} />,
      title: 'Adaptive Dark Mode',
      description: 'A gorgeous dark theme built to optimize focus and minimize late-night eye strain.',
    },
    {
      icon: <SecurityIcon sx={{ fontSize: 32, color: '#3B82F6' }} />,
      title: 'Role-Based Control',
      description: 'Secure data isolation. Admins manage workspace overviews; users focus on tasks.',
    },
    {
      icon: <AssignmentTurnedInIcon sx={{ fontSize: 32, color: '#8B5CF6' }} />,
      title: 'Structured Workflows',
      description: 'Sort, search, and paginate through tasks cleanly to keep day-to-day work organized.',
    },
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#0F172A',
        color: '#FFFFFF',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: '"Plus Jakarta Sans", sans-serif',
      }}
    >
      {/* Decorative background grid and gradients */}
      <Box
        sx={{
          position: 'absolute',
          top: '-20%',
          left: '-10%',
          width: '60vw',
          height: '60vw',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: '-20%',
          right: '-10%',
          width: '60vw',
          height: '60vw',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.1) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Modern Navigation Header */}
      <Box component="header" sx={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', py: 2 }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'between', alignItems: 'center' }} className="flex justify-between items-center">
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <AssignmentTurnedInIcon sx={{ fontSize: 32, color: '#6366F1' }} />
              <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '-1px', display: 'flex', alignItems: 'center' }}>
                TaskFlow
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                component={Link}
                href="/login"
                sx={{
                  color: 'rgba(255, 255, 255, 0.85)',
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '14px',
                  '&:hover': { color: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.05)' },
                }}
              >
                Sign In
              </Button>
              <Button
                component={Link}
                href="/signup"
                variant="contained"
                sx={{
                  bgcolor: '#6366F1',
                  color: '#FFFFFF',
                  textTransform: 'none',
                  fontWeight: 600,
                  px: 3,
                  borderRadius: '20px',
                  boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)',
                  '&:hover': { bgcolor: '#4F46E5' },
                }}
              >
                Sign Up
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Hero Section */}
      <Container maxWidth="lg" sx={{ pt: { xs: 8, md: 12 }, pb: 8 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', mb: 10 }}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              bgcolor: 'rgba(99, 102, 241, 0.1)',
              border: '1px solid rgba(99, 102, 241, 0.2)',
              px: 2,
              py: 0.75,
              borderRadius: '30px',
              mb: 4,
            }}
          >
            <Typography variant="caption" sx={{ color: '#818CF8', fontWeight: 700, letterSpacing: '0.5px' }}>
              INTRODUCING TASKFLOW 2.0
            </Typography>
          </Box>

          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '2.5rem', sm: '3.75rem', md: '5rem' },
              fontWeight: 850,
              lineHeight: 1.1,
              letterSpacing: '-2px',
              maxWidth: 900,
              mb: 3,
            }}
          >
            Your workflows,{' '}
            <Box
              component="span"
              sx={{
                background: 'linear-gradient(to right, #6366F1, #A78BFA, #F472B6)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              beautifully organized
            </Box>
          </Typography>

          <Typography
            variant="h6"
            sx={{
              color: '#94A3B8',
              maxWidth: 640,
              fontWeight: 450,
              lineHeight: 1.6,
              mb: 5,
              fontSize: { xs: '16px', md: '20px' },
            }}
          >
            A high-performance workspace designed to align your daily tasks, files, and project timelines with modern, real-time collaboration.
          </Typography>

          <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' }, width: { xs: '100%', sm: 'auto' } }}>
            <Button
              component={Link}
              href="/signup"
              variant="contained"
              size="large"
              endIcon={<ArrowForwardIcon />}
              sx={{
                bgcolor: '#6366F1',
                px: 4,
                py: 2,
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: 700,
                boxShadow: '0 8px 20px rgba(99, 102, 241, 0.35)',
                '&:hover': { bgcolor: '#4F46E5', transform: 'translateY(-2px)' },
                transition: 'all 0.2s',
              }}
            >
              Get Started for Free
            </Button>
            <Button
              component={Link}
              href="/login"
              variant="outlined"
              size="large"
              sx={{
                color: '#FFFFFF',
                borderColor: 'rgba(255, 255, 255, 0.15)',
                px: 4,
                py: 2,
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: 600,
                '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.05)', transform: 'translateY(-2px)' },
                transition: 'all 0.2s',
              }}
            >
              Sign In
            </Button>
          </Box>
        </Box>

        {/* Premium Dashboard Preview Mockup */}
        <Box
          sx={{
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '24px',
            p: { xs: 2, md: 4 },
            boxShadow: '0 30px 100px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
            mb: 16,
            backdropFilter: 'blur(20px)',
            position: 'relative',
          }}
          className="animate-fade-in"
        >
          {/* Header styling for mockup */}
          <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#EF4444' }} />
            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#F59E0B' }} />
            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#10B981' }} />
          </Box>
          <Box
            sx={{
              borderRadius: '12px',
              overflow: 'hidden',
              bgcolor: '#0B0F19',
              border: '1px solid rgba(255,255,255,0.05)',
              p: 3,
            }}
          >
            {/* Mockup Dashboard Content */}
            <Box sx={{ display: 'flex', justifyContent: 'between', alignItems: 'center', mb: 4 }} className="flex justify-between items-center">
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, textAlign: 'left' }}>Work Workspace</Typography>
                <Typography variant="caption" sx={{ color: '#64748B', display: 'block', textAlign: 'left' }}>Next targets and delivery cycles</Typography>
              </Box>
              <Box sx={{ bgcolor: 'rgba(99,102,241,0.1)', px: 2, py: 0.5, borderRadius: '8px', border: '1px solid rgba(99,102,241,0.2)' }}>
                <Typography variant="caption" sx={{ color: '#818CF8', fontWeight: 600 }}>Active Sprint</Typography>
              </Box>
            </Box>

            <Grid container spacing={3}>
              <Grid item xs={12} md={4}>
                <Box sx={{ bgcolor: '#1E293B', p: 2.5, borderRadius: '12px', borderLeft: '4px solid #F59E0B', textAlign: 'left' }}>
                  <Typography variant="caption" sx={{ color: '#F59E0B', fontWeight: 700 }}>HIGH PRIORITY</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 700, mt: 0.5 }}>Implement JWT Refresh Flow</Typography>
                  <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', mt: 1 }}>Due tomorrow • 2 attachments</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ bgcolor: '#1E293B', p: 2.5, borderRadius: '12px', borderLeft: '4px solid #10B981', textAlign: 'left' }}>
                  <Typography variant="caption" sx={{ color: '#10B981', fontWeight: 700 }}>COMPLETED</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 700, mt: 0.5, textDecoration: 'line-through', opacity: 0.6 }}>Redesign Landing Page</Typography>
                  <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', mt: 1 }}>Finished today • Activity logged</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box sx={{ bgcolor: '#1E293B', p: 2.5, borderRadius: '12px', borderLeft: '4px solid #EF4444', textAlign: 'left' }}>
                  <Typography variant="caption" sx={{ color: '#EF4444', fontWeight: 700 }}>URGENT</Typography>
                  <Typography variant="body1" sx={{ fontWeight: 700, mt: 0.5 }}>Verify Production Alembic Head</Typography>
                  <Typography variant="caption" sx={{ color: '#94A3B8', display: 'block', mt: 1 }}>Due in 2 hours • Critical</Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Box>

        {/* Feature Highlights Grid */}
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography variant="h3" sx={{ fontWeight: 800, letterSpacing: '-1px', mb: 2 }}>
            Engineered for modern workflows
          </Typography>
          <Typography variant="body1" sx={{ color: '#94A3B8', maxWidth: 600, mx: 'auto', mb: 8 }}>
            Built with robust technologies including FastAPI, Next.js, and PostgreSQL to deliver a seamless user experience.
          </Typography>

          <Grid container spacing={4}>
            {features.map((feature, i) => (
              <Grid item xs={12} sm={6} md={4} key={i}>
                <Box
                  sx={{
                    bgcolor: '#1E293B',
                    p: 4,
                    borderRadius: '16px',
                    height: '100%',
                    textAlign: 'left',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    transition: 'all 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      borderColor: 'rgba(99, 102, 241, 0.3)',
                      boxShadow: '0 12px 30px rgba(99, 102, 241, 0.05)',
                    },
                  }}
                >
                  <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#94A3B8', lineHeight: 1.6 }}>
                    {feature.description}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          py: 6,
          bgcolor: '#0B0F19',
          color: '#64748B',
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              justifyContent: 'between',
              alignItems: 'center',
              gap: 3,
            }}
            className="flex flex-col md:flex-row justify-between items-center"
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <AssignmentTurnedInIcon sx={{ color: '#6366F1', fontSize: 24 }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.5px' }}>
                TaskFlow
              </Typography>
            </Box>
            <Typography variant="body2">
              &copy; {new Date().getFullYear()} TaskFlow application. All rights reserved.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
