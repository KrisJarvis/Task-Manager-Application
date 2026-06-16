'use client';

import React, { useState, useRef } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import ListItemSecondaryAction from '@mui/material/ListItemSecondaryAction';
import IconButton from '@mui/material/IconButton';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';
import DownloadIcon from '@mui/icons-material/Download';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import ImageIcon from '@mui/icons-material/Image';
import CircularProgress from '@mui/material/CircularProgress';
import { api } from '@/lib/api';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf', '.doc', '.docx', '.txt'];

export default function FileUpload({ taskId, attachments = [], onAttachmentAdded, onAttachmentRemoved }) {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateFile = (file) => {
    if (!file) return 'No file selected';
    if (file.size > MAX_FILE_SIZE) {
      return 'File exceeds maximum size of 10MB';
    }
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return 'File type not allowed. Supported: Images, PDFs, Docs, TXT';
    }
    return null;
  };

  const uploadFile = async (file) => {
    const fileError = validateFile(file);
    if (fileError) {
      setError(fileError);
      return;
    }

    setError(null);
    setUploading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const data = await api.post(`/api/tasks/${taskId}/attachments`, formData);
      if (onAttachmentAdded) {
        onAttachmentAdded(data);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'File upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      uploadFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  const handleDownload = (attachment) => {
    const token = localStorage.getItem('access_token');
    const apiURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    // Secure download via browser redirect with auth query param or api call
    // Since browser download requires window.open, we can use the download endpoint directly
    window.open(`${apiURL}/api/attachments/${attachment.id}/download?token=${token || ''}`, '_blank');
  };

  const handleDelete = async (attachmentId) => {
    try {
      await api.delete(`/api/attachments/${attachmentId}`);
      if (onAttachmentRemoved) {
        onAttachmentRemoved(attachmentId);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to delete attachment');
    }
  };

  const isImage = (contentType) => {
    return contentType?.startsWith('image/');
  };

  const formatBytes = (bytes, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  return (
    <Box className="flex flex-col gap-4">
      {error && (
        <Box sx={{ p: 2, bgcolor: 'error.light', color: 'error.contrastText', borderRadius: 1 }}>
          <Typography variant="body2">{error}</Typography>
        </Box>
      )}

      {/* Drag & drop zone */}
      <Box
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={onButtonClick}
        sx={{
          p: 4,
          border: '2px dashed',
          borderColor: dragActive ? 'primary.main' : 'divider',
          borderRadius: 2,
          bgcolor: dragActive ? 'rgba(99, 102, 241, 0.04)' : 'background.default',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'all 0.2s',
          '&:hover': {
            borderColor: 'primary.main',
            bgcolor: 'rgba(99, 102, 241, 0.02)',
          },
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleChange}
          accept={ALLOWED_EXTENSIONS.join(',')}
        />
        {uploading ? (
          <Box className="flex flex-col items-center gap-2">
            <CircularProgress size={40} />
            <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
              Uploading attachment...
            </Typography>
          </Box>
        ) : (
          <Box className="flex flex-col items-center gap-2">
            <CloudUploadIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
            <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary' }}>
              Drag and drop your file here, or{' '}
              <span className="text-indigo-600 dark:text-indigo-400 font-bold">browse</span>
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Supports Images, PDFs, Word, and TXT documents (Max 10MB)
            </Typography>
          </Box>
        )}
      </Box>

      {/* Attachments List */}
      {attachments.length > 0 && (
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
            Attachments ({attachments.length})
          </Typography>
          <List sx={{ bgcolor: 'background.paper', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            {attachments.map((file) => (
              <ListItem
                key={file.id}
                sx={{
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  '&:last-child': { borderBottom: 'none' },
                }}
              >
                <Box className="mr-3 flex items-center">
                  {isImage(file.content_type) ? (
                    <ImageIcon color="primary" />
                  ) : (
                    <InsertDriveFileIcon color="action" />
                  )}
                </Box>
                <ListItemText
                  primary={
                    <Typography
                      noWrap
                      sx={{
                        fontWeight: 600,
                        fontSize: '14px',
                        maxWidth: { xs: 150, sm: 300, md: 450 },
                      }}
                    >
                      {file.filename}
                    </Typography>
                  }
                  secondary={
                    <Typography
                      variant="body2"
                      sx={{ fontSize: '12px', color: 'text.secondary' }}
                    >
                      {formatBytes(file.file_size)}
                    </Typography>
                  }
                />
                <ListItemSecondaryAction>
                  <IconButton
                    edge="end"
                    aria-label="download"
                    onClick={() => handleDownload(file)}
                    sx={{ mr: 1, color: 'primary.main' }}
                  >
                    <DownloadIcon />
                  </IconButton>
                  <IconButton
                    edge="end"
                    aria-label="delete"
                    onClick={() => handleDelete(file.id)}
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        </Box>
      )}
    </Box>
  );
}
