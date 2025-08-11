import React, { useState, useEffect } from 'react';
import { 
  Box, 
  List, 
  ListItem, 
  ListItemButton, 
  ListItemText, 
  Typography, 
  Divider, 
  IconButton, 
  Drawer, 
  useTheme, 
  useMediaQuery,
  Menu,
  MenuItem,
  TextField,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Button,
  Tooltip,
  Avatar,
  Paper,
  CircularProgress,
  InputAdornment
} from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import HistoryIcon from '@mui/icons-material/History';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import SearchIcon from '@mui/icons-material/Search';
import { getAllConversations, renameConversation, deleteConversation } from '../services/api';
import { format } from 'date-fns';

const drawerWidth = 280;

const ConversationSidebar = ({ selectedConversationId, setSelectedConversationId, setConversationId }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [open, setOpen] = useState(!isMobile);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [menuAnchorEl, setMenuAnchorEl] = useState(null);
  const [activeConversation, setActiveConversation] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredConversations, setFilteredConversations] = useState([]);

  // Fetch all conversations
  const fetchConversations = async () => {
    try {
      setLoading(true);
      const data = await getAllConversations();
      setConversations(data.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)));
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchConversations();
  }, []);

  // Close drawer on mobile when selection changes
  useEffect(() => {
    if (isMobile && selectedConversationId) {
      setOpen(false);
    }
  }, [selectedConversationId, isMobile]);

  // Filter conversations based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredConversations(conversations);
    } else {
      const query = searchQuery.toLowerCase();
      setFilteredConversations(
        conversations.filter(conv => 
          conv.title?.toLowerCase().includes(query) || 
          conv.preview?.toLowerCase().includes(query)
        )
      );
    }
  }, [searchQuery, conversations]);

  // Handle conversation click
  const handleConversationClick = (id) => {
    setSelectedConversationId(id);
    setConversationId(id);
    localStorage.setItem('conversationId', id);
  };

  // Handle new conversation
  const handleNewConversation = () => {
    setSelectedConversationId(null);
    setConversationId(null);
    localStorage.removeItem('conversationId');
    if (isMobile) {
      setOpen(false);
    }
  };

  // Handle opening the context menu
  const handleMenuOpen = (event, conversation) => {
    event.stopPropagation();
    setMenuAnchorEl(event.currentTarget);
    setActiveConversation(conversation);
  };

  // Handle closing the context menu
  const handleMenuClose = () => {
    setMenuAnchorEl(null);
  };

  // Handle edit conversation dialog
  const handleEditClick = () => {
    handleMenuClose();
    setNewTitle(activeConversation.title || activeConversation.preview);
    setEditDialogOpen(true);
  };

  // Handle delete conversation dialog
  const handleDeleteClick = () => {
    handleMenuClose();
    setDeleteDialogOpen(true);
  };

  // Handle save edit
  const handleSaveEdit = async () => {
    try {
      setLoading(true);
      await renameConversation(activeConversation.id, newTitle);
      await fetchConversations();
      setEditDialogOpen(false);
    } catch (error) {
      console.error('Error renaming conversation:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle confirm delete
  const handleConfirmDelete = async () => {
    try {
      setLoading(true);
      await deleteConversation(activeConversation.id);
      
      if (selectedConversationId === activeConversation.id) {
        setSelectedConversationId(null);
        setConversationId(null);
        localStorage.removeItem('conversationId');
      }
      
      await fetchConversations();
      setDeleteDialogOpen(false);
    } catch (error) {
      console.error('Error deleting conversation:', error);
    } finally {
      setLoading(false);
    }
  };

  // Format conversation preview
  const formatPreview = (text) => {
    return text.length > 40 ? text.substring(0, 40) + '...' : text;
  };

  // Format date
  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), 'MMM d, h:mm a');
    } catch (e) {
      return '';
    }
  };

  // Toggle drawer
  const toggleDrawer = () => {
    setOpen(!open);
  };

  // Generate avatar text from conversation preview
  const getAvatarText = (text) => {
    if (!text) return "C";
    const words = text.split(' ');
    if (words.length === 1) {
      return text.substring(0, 1).toUpperCase();
    }
    return (words[0][0] + words[1][0]).toUpperCase();
  };

  return (
    <>
      {/* Toggle button that's always visible */}
      <Tooltip title={open ? "Hide sidebar" : "Show sidebar"}>
        <Paper
          elevation={1}
          sx={{
            position: 'fixed',
            left: open ? drawerWidth - 15 : 10,
            top: 72, // Moved higher
            zIndex: 1200,
            bgcolor: 'background.paper',
            borderRadius: 1, // Sharp corners
            border: '1px solid',
            borderColor: 'divider',
            transition: theme.transitions.create(['left'], {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.leavingScreen,
            }),
          }}
        >
          <IconButton
            color="primary"
            onClick={toggleDrawer}
            size="small"
            sx={{ p: 0.8 }}
          >
            {open ? <ChevronLeftIcon /> : <ChevronRightIcon />}
          </IconButton>
        </Paper>
      </Tooltip>

      {/* Drawer for chat history */}
      <Drawer
        variant={isMobile ? "temporary" : "persistent"}
        anchor="left"
        open={open}
        onClose={() => setOpen(false)}
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider',
            boxShadow: 'none',
            borderRadius: 0, // Sharp corners
          },
        }}
      >
        {/* New conversation button */}
        <Box sx={{ p: 2 }}>
          <Box 
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              mb: 2
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <HistoryIcon color="primary" sx={{ mr: 1 }} />
              <Typography variant="h6" fontWeight="bold">Conversations</Typography>
            </Box>
          </Box>
          
          <Button
            fullWidth
            variant="contained"
            color="primary"
            startIcon={<AddCircleIcon />}
            onClick={handleNewConversation}
            sx={{
              borderRadius: 1, // Sharp corners
              py: 1,
              boxShadow: 1,
              textTransform: 'none',
              fontSize: '0.9rem'
            }}
          >
            New Conversation
          </Button>
        </Box>
        
        <Divider />
        
        {/* Search input */}
        <Box sx={{ px: 2, pb: 2 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search conversations"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
              sx: { borderRadius: 1 }
            }}
            sx={{ mt: 1.5 }}
          />
        </Box>
        
        {loading && (
          <Box sx={{ p: 2, textAlign: 'center' }}>
            <CircularProgress size={24} />
          </Box>
        )}
        
        <List sx={{ overflow: 'auto', py: 0 }}>
          {filteredConversations.map((conversation) => (
            <ListItem 
              key={conversation.id} 
              disablePadding
              secondaryAction={
                <IconButton 
                  edge="end" 
                  onClick={(e) => handleMenuOpen(e, conversation)}
                  size="small"
                  sx={{ opacity: 0.6, '&:hover': { opacity: 1 } }}
                >
                  <MoreVertIcon fontSize="small" />
                </IconButton>
              }
              sx={{
                borderBottom: '1px solid',
                borderColor: 'divider',
              }}
            >
              <ListItemButton 
                selected={selectedConversationId === conversation.id}
                onClick={() => handleConversationClick(conversation.id)}
                sx={{ 
                  borderLeft: selectedConversationId === conversation.id 
                    ? `3px solid ${theme.palette.primary.main}` 
                    : '3px solid transparent',
                  pr: 7,
                  py: 1.5,
                  transition: 'all 0.2s',
                  '&.Mui-selected': {
                    backgroundColor: theme.palette.mode === 'dark' 
                      ? 'rgba(25, 118, 210, 0.15)'
                      : 'rgba(25, 118, 210, 0.08)',
                    '&:hover': {
                      backgroundColor: theme.palette.mode === 'dark' 
                        ? 'rgba(25, 118, 210, 0.25)'
                        : 'rgba(25, 118, 210, 0.12)',
                    }
                  },
                  '&:hover': {
                    backgroundColor: theme.palette.mode === 'dark' 
                      ? 'rgba(255, 255, 255, 0.05)'
                      : 'rgba(0, 0, 0, 0.04)',
                  }
                }}
              >
                <Avatar 
                  sx={{ 
                    width: 36, 
                    height: 36, 
                    bgcolor: selectedConversationId === conversation.id 
                      ? 'primary.main' 
                      : theme.palette.mode === 'dark' 
                        ? 'rgba(25, 118, 210, 0.2)'
                        : 'rgba(25, 118, 210, 0.12)',
                    color: selectedConversationId === conversation.id
                      ? 'white'
                      : 'primary.main',
                    fontSize: '0.85rem',
                    fontWeight: 'bold',
                    mr: 1.5,
                    borderRadius: 1, // Sharp corners
                  }}
                >
                  {getAvatarText(conversation.preview)}
                </Avatar>
                
                <ListItemText 
                  primary={conversation.title || formatPreview(conversation.preview)}
                  secondary={formatDate(conversation.updatedAt)}
                  primaryTypographyProps={{
                    noWrap: true,
                    style: { 
                      fontWeight: selectedConversationId === conversation.id ? 600 : 400,
                      fontSize: '0.9rem',
                    }
                  }}
                  secondaryTypographyProps={{
                    style: {
                      fontSize: '0.75rem',
                    }
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
          {filteredConversations.length === 0 && (
            <Box sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                {conversations.length === 0 
                  ? "No conversations yet" 
                  : "No matching conversations"}
              </Typography>
            </Box>
          )}
        </List>
        
        {/* Context Menu */}
        <Menu
          anchorEl={menuAnchorEl}
          open={Boolean(menuAnchorEl)}
          onClose={handleMenuClose}
          PaperProps={{
            elevation: 3,
            sx: { 
              minWidth: 180,
              borderRadius: 1, // Sharp corners
              '& .MuiMenuItem-root': {
                py: 1,
              }
            }
          }}
        >
          <MenuItem onClick={handleEditClick}>
            <EditIcon fontSize="small" sx={{ mr: 1.5 }} />
            Rename
          </MenuItem>
          <MenuItem onClick={handleDeleteClick} sx={{ color: 'error.main' }}>
            <DeleteIcon fontSize="small" sx={{ mr: 1.5 }} />
            Delete
          </MenuItem>
        </Menu>
        
        {/* Edit Dialog */}
        <Dialog 
          open={editDialogOpen} 
          onClose={() => setEditDialogOpen(false)}
          PaperProps={{
            sx: { borderRadius: 1 } // Sharp corners
          }}
        >
          <DialogTitle>Rename Conversation</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Enter a new name for this conversation:
            </DialogContentText>
            <TextField
              autoFocus
              margin="dense"
              fullWidth
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              sx={{ mt: 2 }}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button 
              onClick={() => setEditDialogOpen(false)}
              variant="outlined"
              sx={{ borderRadius: 1 }} // Sharp corners
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveEdit} 
              variant="contained" 
              color="primary"
              sx={{ borderRadius: 1 }} // Sharp corners
            >
              Save
            </Button>
          </DialogActions>
        </Dialog>
        
        {/* Delete Confirmation Dialog */}
        <Dialog 
          open={deleteDialogOpen} 
          onClose={() => setDeleteDialogOpen(false)}
          PaperProps={{
            sx: { borderRadius: 1 } // Sharp corners
          }}
        >
          <DialogTitle>Delete Conversation</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Are you sure you want to delete this conversation? This action cannot be undone.
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button 
              onClick={() => setDeleteDialogOpen(false)}
              variant="outlined"
              sx={{ borderRadius: 1 }} // Sharp corners
            >
              Cancel
            </Button>
            <Button 
              onClick={handleConfirmDelete} 
              variant="contained" 
              color="error"
              sx={{ borderRadius: 1 }} // Sharp corners
            >
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Drawer>
    </>
  );
};

export default ConversationSidebar; // Updated export name