import React, { useState, useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Box, Typography, Paper, AppBar, Toolbar, Badge, IconButton, useMediaQuery } from '@mui/material';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import ChatWindow from './components/ChatWindow';
import ConversationSidebar from './components/ConversationSidebar'; // Fixed import
import './App.css';

function App() {
  const [conversationId, setConversationId] = useState(null);
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [mode, setMode] = useState(localStorage.getItem('themeMode') || 'light');
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');
  
  // Initialize theme mode based on user preference
  useEffect(() => {
    if (!localStorage.getItem('themeMode')) {
      setMode(prefersDarkMode ? 'dark' : 'light');
    }
  }, [prefersDarkMode]);
  
  // Toggle theme mode
  const toggleThemeMode = () => {
    const newMode = mode === 'light' ? 'dark' : 'light';
    setMode(newMode);
    localStorage.setItem('themeMode', newMode);
  };
  
  // Create theme with dynamic light/dark mode
  const theme = createTheme({
    palette: {
      mode,
      primary: {
        light: '#64b5f6',
        main: '#1976d2',
        dark: '#115293',
        contrastText: '#fff',
      },
      secondary: {
        light: '#4aedc4',
        main: '#1de9b6',
        dark: '#14a37f',
        contrastText: '#000',
      },
      background: {
        default: mode === 'dark' ? '#121212' : '#f9fafb',
        paper: mode === 'dark' ? '#1e1e1e' : '#ffffff',
      }
    },
    shape: {
      borderRadius: 4,
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h5: {
        fontWeight: 600,
      },
      h6: {
        fontWeight: 600,
      },
      subtitle1: {
        fontWeight: 500,
      }
    },
    components: {
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
            backgroundImage: mode === 'dark' 
              ? 'linear-gradient(to right, #1e1e1e, #252525)' 
              : 'linear-gradient(to right, #ffffff, #f9fafb)',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            boxShadow: 'none',
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': {
              boxShadow: 'none',
            },
          },
          containedPrimary: {
            background: 'linear-gradient(45deg, #1976d2 30%, #2196f3 90%)',
          }
        },
      },
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            scrollbarWidth: 'thin',
            '&::-webkit-scrollbar': {
              width: '6px',
              height: '6px',
            },
            '&::-webkit-scrollbar-track': {
              background: mode === 'dark' ? '#1e1e1e' : '#f1f1f1',
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: mode === 'dark' ? '#555' : '#aaa',
              borderRadius: '3px',
            },
            '&::-webkit-scrollbar-thumb:hover': {
              background: mode === 'dark' ? '#666' : '#999',
            },
          },
        },
      },
    },
  });

  // Initialize a new conversation or load existing one
  useEffect(() => {
    const storedConversationId = localStorage.getItem('conversationId');
    if (storedConversationId) {
      fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/history/${storedConversationId}`)
        .then(r => {
          if (r.status === 404) {
            console.warn('[App] Stored conversationId no longer exists, clearing.');
            localStorage.removeItem('conversationId');
          } else {
            setConversationId(storedConversationId);
            setSelectedConversationId(storedConversationId);
          }
        })
        .catch(() => {});
    }
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: 'background.default' }}>
        <AppBar position="static" elevation={0} sx={{ 
          borderBottom: 1, 
          borderColor: 'divider', 
          bgcolor: 'background.paper',
          color: 'primary.main'
        }}>
          <Toolbar sx={{ minHeight: 64 }}>
            <Badge 
              badgeContent="" 
              variant="dot" 
              color="secondary" 
              overlap="circular"
              sx={{ mr: 2 }}
            >
              <MedicalServicesIcon sx={{ fontSize: 28, color: 'primary.main' }} />
            </Badge>
            
            <Typography variant="h5" component="div" sx={{ 
              flexGrow: 1, 
              fontWeight: 700,
              background: 'linear-gradient(90deg, #1976d2, #64b5f6)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.5px',
            }}>
              HealthAssist Pro
            </Typography>
            
            {/* Theme toggle button */}
            <IconButton onClick={toggleThemeMode} color="primary">
              {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>
          </Toolbar>
        </AppBar>

        <Box sx={{ display: 'flex', flexGrow: 1, overflow: 'hidden' }}>
          {/* Conversation Sidebar */}
          <ConversationSidebar
            selectedConversationId={selectedConversationId}
            setSelectedConversationId={setSelectedConversationId}
            setConversationId={setConversationId}
          />

          {/* Main Chat Area */}
          <Box sx={{ 
            flexGrow: 1, 
            p: { xs: 1.5, sm: 2, md: 2.5 },
            transition: theme.transitions.create(['margin'], {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.leavingScreen,
            }),
          }}>
            <Paper 
              elevation={0} 
              sx={{ 
                borderRadius: 1, 
                height: '100%', 
                overflow: 'hidden',
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
              }}
            >
              <ChatWindow 
                conversationId={conversationId} 
                setConversationId={setConversationId} 
              />
            </Paper>
          </Box>
        </Box>

        <Box sx={{ 
          p: 1.5, 
          textAlign: 'center', 
          borderTop: 1, 
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}>
          <Typography variant="caption" color="text.secondary">
            Disclaimer: This system is intended for educational purposes only and should not be used for diagnostic decisions.
          </Typography>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default App;
