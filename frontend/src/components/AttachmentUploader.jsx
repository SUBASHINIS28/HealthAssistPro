import React, { useState } from 'react';
import { Box, IconButton, Tooltip, CircularProgress, Modal, Paper, Typography } from '@mui/material';
import CancelIcon from '@mui/icons-material/Cancel';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import ZoomOutMapIcon from '@mui/icons-material/ZoomOutMap';

const ImageUploader = ({ setImage, setImagePreview, imagePreview }) => {
  const fileInputRef = React.useRef(null);
  const [uploading, setUploading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  
  const handleImageClick = () => {
    if (imagePreview) {
      setPreviewOpen(true);
    } else {
      fileInputRef.current.click();
    }
  };
  
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploading(true);
      setImage(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleRemoveImage = (e) => {
    e.stopPropagation();
    setImage(null);
    setImagePreview(null);
    fileInputRef.current.value = '';
  };
  
  return (
    <>
      <Box className="relative">
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          ref={fileInputRef}
          style={{ display: 'none' }}
          data-testid="image-upload-input"
        />
        
        {uploading ? (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mr: 2 }}>
            <CircularProgress size={24} />
          </Box>
        ) : imagePreview ? (
          <Paper
            elevation={0}
            sx={{
              mr: 2,
              p: 0.5,
              borderRadius: 1, // Sharp corners
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Box 
              component="img"
              src={imagePreview}
              alt="Upload preview"
              onClick={() => setPreviewOpen(true)}
              sx={{ 
                width: 36,
                height: 36,
                borderRadius: 0.5, // Sharp corners
                objectFit: 'cover',
                cursor: 'pointer',
              }}
            />
            
            <Tooltip title="Remove image">
              <IconButton 
                size="small" 
                onClick={handleRemoveImage}
                color="error"
              >
                <CancelIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="View full size">
              <IconButton 
                size="small" 
                onClick={() => setPreviewOpen(true)}
                color="primary"
              >
                <ZoomOutMapIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Paper>
        ) : (
          <Tooltip title="Attach image">
            <Paper
              elevation={0}
              onClick={handleImageClick}
              sx={{ 
                mr: 2,
                px: 1.5,
                py: 0.75,
                borderRadius: 1, // Sharp corners
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                border: '1px solid',
                borderColor: 'divider',
                transition: 'all 0.2s ease',
                '&:hover': {
                  bgcolor: theme => theme.palette.mode === 'dark' 
                    ? 'rgba(255, 255, 255, 0.05)'
                    : 'rgba(0, 0, 0, 0.04)',
                  borderColor: 'primary.main',
                }
              }}
            >
              <AddPhotoAlternateIcon color="primary" fontSize="small" />
              <Typography variant="body2" color="primary">
                Image
              </Typography>
            </Paper>
          </Tooltip>
        )}
      </Box>
      
      {/* Image Preview Modal */}
      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        aria-labelledby="image-preview-modal"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 2
        }}
      >
        <Box 
          sx={{
            position: 'relative',
            maxWidth: '90vw',
            maxHeight: '90vh',
            outline: 'none',
            borderRadius: 1, // Sharp corners
            overflow: 'hidden',
            boxShadow: 24,
            bgcolor: 'background.paper',
            p: 1,
            '&:focus': {
              outline: 'none'
            }
          }}
        >
          <Box
            component="img"
            src={imagePreview}
            alt="Full size preview"
            sx={{
              maxWidth: '100%',
              maxHeight: '90vh',
              objectFit: 'contain',
              backgroundColor: 'background.paper',
              borderRadius: 1, // Sharp corners
            }}
          />
          <IconButton
            onClick={() => setPreviewOpen(false)}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              bgcolor: 'rgba(0,0,0,0.5)',
              color: 'white',
              '&:hover': {
                bgcolor: 'rgba(0,0,0,0.7)',
              }
            }}
          >
            <CancelIcon />
          </IconButton>
        </Box>
      </Modal>
    </>
  );
};

export default ImageUploader;