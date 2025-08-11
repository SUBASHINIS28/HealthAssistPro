import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Box, TextField, CircularProgress, Divider, Typography, IconButton, InputAdornment, Fade, Tooltip, Paper, useTheme, Drawer, Chip, Avatar, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import CompareIcon from '@mui/icons-material/Compare';
import TimelineIcon from '@mui/icons-material/Timeline';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningIcon from '@mui/icons-material/Warning';
import ErrorIcon from '@mui/icons-material/Error';
import MessageBubble from './ChatMessage';
import ImageUploader from './AttachmentUploader';
import SuggestionChips from './SuggestionChips';
import { sendMessage, getConversationHistory } from '../services/api';

const ChatWindow = ({ conversationId, setConversationId }) => {
  const theme = useTheme();
  const [message, setMessage] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const inputRef = useRef(null);
  
  // New states for clinical features
  const [timelineEvents, setTimelineEvents] = useState([]);
  const [showTimeline, setShowTimeline] = useState(false);
  const [differentialMatrix, setDifferentialMatrix] = useState(null);
  const [showDifferentialMatrix, setShowDifferentialMatrix] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  // Load conversation history if conversationId exists
  useEffect(() => {
    if (conversationId) {
      getConversationHistory(conversationId)
        .then(data => {
          setMessages(data.messages || []);
          
          // Extract timeline events from existing messages
          const extractedEvents = extractTimelineEvents(data.messages || []);
          setTimelineEvents(extractedEvents);
          
          setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        })
        .catch(error => console.error('Error fetching conversation history:', error));
    } else {
      setMessages([]);
      setTimelineEvents([]);
    }
  }, [conversationId]);

  // Extract timeline events from messages
  const extractTimelineEvents = (msgs) => {
    const events = [];
    const timePatterns = [
      { regex: /(\d+)\s*days? ago/gi, unit: 'days' },
      { regex: /(\d+)\s*weeks? ago/gi, unit: 'weeks' },
      { regex: /(\d+)\s*months? ago/gi, unit: 'months' },
      { regex: /since yesterday/gi, unit: 'days', value: 1 },
      { regex: /since last week/gi, unit: 'weeks', value: 1 },
      { regex: /since last month/gi, unit: 'months', value: 1 },
      { regex: /started today/gi, unit: 'days', value: 0 },
      { regex: /this morning/gi, unit: 'days', value: 0 },
      { regex: /this afternoon/gi, unit: 'days', value: 0 },
      { regex: /tonight/gi, unit: 'days', value: 0 }
    ];
    
    msgs.forEach(msg => {
      if (msg.role !== 'assistant' || !msg.content) return;
      
      // Process each line in the message
      const lines = msg.content.split('\n');
      lines.forEach(line => {
        // Look for temporal patterns in each line
        timePatterns.forEach(pattern => {
          const matches = [...line.matchAll(pattern.regex)];
          matches.forEach(match => {
            // Calculate relative date
            const now = new Date();
            const relativeDate = new Date();
            
            if (pattern.value !== undefined) {
              switch(pattern.unit) {
                case 'days': 
                  relativeDate.setDate(now.getDate() - pattern.value);
                  break;
                case 'weeks':
                  relativeDate.setDate(now.getDate() - (pattern.value * 7));
                  break;
                case 'months':
                  relativeDate.setMonth(now.getMonth() - pattern.value);
                  break;
              }
            } else if (match[1]) {
              const value = parseInt(match[1]);
              switch(pattern.unit) {
                case 'days': 
                  relativeDate.setDate(now.getDate() - value);
                  break;
                case 'weeks':
                  relativeDate.setDate(now.getDate() - (value * 7));
                  break;
                case 'months':
                  relativeDate.setMonth(now.getMonth() - value);
                  break;
              }
            }
            
            // Extract the clinical event description (the sentence containing the time reference)
            const sentencePattern = /[^.!?]+[.!?]/g;
            let containingSentence = "";
            let sentenceMatch;
            
            while ((sentenceMatch = sentencePattern.exec(line)) !== null) {
              if (sentenceMatch[0].includes(match[0])) {
                containingSentence = sentenceMatch[0].trim();
                break;
              }
            }
            
            if (!containingSentence) {
              containingSentence = line.trim();
            }
            
            // Add to events
            events.push({
              id: `${msg.id}-${events.length}`,
              text: containingSentence,
              timeReference: match[0],
              date: relativeDate,
              messageId: msg.id,
              timestamp: msg.timestamp
            });
          });
        });
      });
    });
    
    // Sort events by date
    return events.sort((a, b) => a.date - b.date);
  };
  
  // Calculate confidence score based on message content
  const calculateConfidence = (messageData) => {
    if (!messageData || !messageData.content) return { score: 'Unknown', reason: 'No data available' };
    
    const content = messageData.content.toLowerCase();
    let score = 'Moderate';
    let reason = '';
    
    // Check for uncertainty qualifiers
    const uncertaintyPhrases = ['possibly', 'suggests', 'could be', 'might be', 'uncertain', 'unclear'];
    const certaintyPhrases = ['certainly', 'definitely', 'clear case of', 'strongly indicates', 'confident'];
    
    let uncertaintyCount = 0;
    let certaintyCount = 0;
    
    uncertaintyPhrases.forEach(phrase => {
      if (content.includes(phrase)) uncertaintyCount++;
    });
    
    certaintyPhrases.forEach(phrase => {
      if (content.includes(phrase)) certaintyCount++;
    });
    
    // Check differential diagnoses count
    let differentialCount = 0;
    if (messageData.data && messageData.data.differentialDiagnoses) {
      differentialCount = messageData.data.differentialDiagnoses.length;
    }
    
    // Check recommended steps count
    let recommendedStepsCount = 0;
    if (messageData.data && messageData.data.recommendedNextSteps) {
      recommendedStepsCount = messageData.data.recommendedNextSteps.length;
    }
    
    // Determine confidence score
    if (certaintyCount > uncertaintyCount && differentialCount <= 2 && recommendedStepsCount >= 3) {
      score = 'High';
      reason = 'Clear diagnostic language with specific recommendations';
    } else if (uncertaintyCount > 2 || differentialCount > 3) {
      score = 'Low';
      reason = `${uncertaintyCount} uncertainty phrases and ${differentialCount} differential diagnoses`;
    } else {
      reason = 'Mixed diagnostic certainty';
    }
    
    return { score, reason };
  };
  
  // Generate differential matrix from assistant response
  const generateDifferentialMatrix = (messageData) => {
    if (!messageData || !messageData.data || !messageData.data.differentialDiagnoses) {
      return null;
    }
    
    const { primaryDiagnosis, differentialDiagnoses } = messageData.data;
    
    if (!primaryDiagnosis && (!differentialDiagnoses || differentialDiagnoses.length === 0)) {
      return null;
    }
    
    // Create array with primary diagnosis first, then differentials
    const diagnoses = [];
    if (primaryDiagnosis) {
      diagnoses.push({
        ...primaryDiagnosis,
        isPrimary: true
      });
    }
    
    if (differentialDiagnoses && differentialDiagnoses.length > 0) {
      differentialDiagnoses.forEach(diff => {
        diagnoses.push({
          ...diff,
          isPrimary: false
        });
      });
    }
    
    // Generate heuristic features based on diagnosis names
    const features = generateHeuristicFeatures(diagnoses);
    
    return {
      diagnoses,
      features
    };
  };
  
  // Generate heuristic features based on diagnosis names
  const generateHeuristicFeatures = (diagnoses) => {
    const features = [];
    
    // Common clinical features to check for in diagnosis names
    const featurePatterns = [
      { name: 'Acute vs Chronic', keywords: ['acute', 'chronic'] },
      { name: 'Bacterial vs Viral', keywords: ['bacterial', 'viral', 'infection'] },
      { name: 'Inflammatory', keywords: ['inflammatory', 'inflammation', '-itis'] },
      { name: 'Location', keywords: ['upper', 'lower', 'right', 'left', 'central'] },
      { name: 'System', keywords: ['respiratory', 'cardiac', 'gastrointestinal', 'neurological'] }
    ];
    
    featurePatterns.forEach(pattern => {
      const featureValues = {};
      let hasValues = false;
      
      diagnoses.forEach(diagnosis => {
        const name = diagnosis.name.toLowerCase();
        
        pattern.keywords.forEach(keyword => {
          if (name.includes(keyword)) {
            featureValues[diagnosis.name] = keyword;
            hasValues = true;
          }
        });
      });
      
      if (hasValues) {
        features.push({
          name: pattern.name,
          values: featureValues
        });
      }
    });
    
    // Add severity as a feature (heuristic)
    const severityFeature = { name: 'Severity', values: {} };
    let hasSeverity = false;
    
    diagnoses.forEach(diagnosis => {
      const name = diagnosis.name.toLowerCase();
      if (name.includes('severe') || name.includes('major')) {
        severityFeature.values[diagnosis.name] = 'High';
        hasSeverity = true;
      } else if (name.includes('mild') || name.includes('minor')) {
        severityFeature.values[diagnosis.name] = 'Low';
        hasSeverity = true;
      } else {
        severityFeature.values[diagnosis.name] = 'Moderate';
        hasSeverity = true;
      }
    });
    
    if (hasSeverity) {
      features.push(severityFeature);
    }
    
    return features;
  };
  
  // Copy differential matrix to clipboard
  const copyMatrixToClipboard = () => {
    if (!differentialMatrix) return;
    
    let text = "DIFFERENTIAL COMPARISON MATRIX\n\n";
    
    // Add diagnoses
    text += "DIAGNOSES:\n";
    differentialMatrix.diagnoses.forEach(diagnosis => {
      text += `${diagnosis.isPrimary ? '* PRIMARY: ' : '- '} ${diagnosis.name}`;
      if (diagnosis.icd10Code) text += ` (ICD-10: ${diagnosis.icd10Code})`;
      text += "\n";
    });
    
    // Add features
    text += "\nFEATURES:\n";
    differentialMatrix.features.forEach(feature => {
      text += `${feature.name}:\n`;
      Object.entries(feature.values).forEach(([diagnosis, value]) => {
        text += `- ${diagnosis}: ${value}\n`;
      });
      text += "\n";
    });
    
    // Copy to clipboard
    navigator.clipboard.writeText(text).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    });
  };

  // Scroll to bottom when new messages are added
  useEffect(() => {
    const container = messagesContainerRef.current;
    const handleScroll = () => {
      if (container) {
        const { scrollTop, scrollHeight, clientHeight } = container;
        const isScrolledToBottom = scrollHeight - scrollTop - clientHeight < 50;
        setHasNewMessages(!isScrolledToBottom && messages.length > 0);
      }
    };

    if (container) {
      container.addEventListener('scroll', handleScroll);
      handleScroll();
    }

    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
    };
  }, [messages]);

  // Extract timeline events when messages change
  useEffect(() => {
    const extractedEvents = extractTimelineEvents(messages);
    setTimelineEvents(extractedEvents);
    
    // Check for differential diagnoses in the latest message
    if (messages.length > 0) {
      const lastAssistantMsg = [...messages].reverse().find(m => m.role === 'assistant');
      if (lastAssistantMsg) {
        const matrix = generateDifferentialMatrix(lastAssistantMsg);
        if (matrix) {
          setDifferentialMatrix(matrix);
        }
      }
    }
  }, [messages]);

  // Handle scrolling to bottom
  const handleScrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    setHasNewMessages(false);
  };

  // Handle sending message
  const handleSend = async () => {
    if ((!message.trim() && !image) || loading) return;

    const newMessage = {
      id: Date.now().toString(),
      content: message,
      role: 'user',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, newMessage]);
    setMessage('');
    setLoading(true);

    // Scroll to bottom after sending message
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);

    try {
      const response = await sendMessage(message, image, conversationId);
      
      if (!conversationId) {
        setConversationId(response.conversationId);
        localStorage.setItem('conversationId', response.conversationId);
      }
      
      // Create assistant message with response data
      const assistantMessage = {
        id: Date.now().toString(),
        content: response.text,
        role: 'assistant',
        timestamp: new Date().toISOString(),
        data: response.data
      };
      
      setMessages(prev => [...prev, assistantMessage]);
      
      // Clear image after sending
      setImage(null);
      setImagePreview(null);
      
      // Focus input after sending
      inputRef.current?.focus();
      
      // Scroll to bottom after receiving response
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (error) {
      console.error('Error sending message:', error);
      // Add error message
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        content: "Sorry, there was an error processing your request. Please try again.",
        role: 'error',
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setLoading(false);
    }
  };

  // Handle enter key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Handle suggestion selection
  const handleSuggestionSelect = (text) => {
    setMessage(text);
    inputRef.current?.focus();
  };

  // Export chat function
  const handleExportChat = () => {
    // Format the messages
    const exportContent = messages.map(msg => {
      const role = msg.role === 'user' ? 'You' : 'HealthAssist Pro';
      return `${role} (${new Date(msg.timestamp).toLocaleString()}):\n${msg.content}\n\n`;
    }).join('');
    
    const blob = new Blob([exportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `healthassist-chat-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Render timeline component
  const renderTimeline = () => {
    if (timelineEvents.length === 0) {
      return (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography color="text.secondary">
            No timeline events detected in the conversation.
          </Typography>
        </Box>
      );
    }
    
    return (
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Clinical Timeline</Typography>
        <Box sx={{ position: 'relative', ml: 1.5, borderLeft: '2px solid', borderColor: 'divider', pl: 3 }}>
          {timelineEvents.map((event, index) => (
            <Box 
              key={event.id} 
              sx={{ 
                mb: 3, 
                position: 'relative',
                '&:before': {
                  content: '""',
                  position: 'absolute',
                  left: -36,
                  top: 10,
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  backgroundColor: 'primary.main',
                  border: '2px solid white',
                  zIndex: 1
                }
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
                {event.date.toLocaleDateString()} 
                <Typography variant="caption" sx={{ ml: 1, fontStyle: 'italic' }}>
                  ({event.timeReference})
                </Typography>
              </Typography>
              <Paper elevation={0} sx={{ p: 1.5, borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="body2">{event.text}</Typography>
              </Paper>
            </Box>
          ))}
        </Box>
      </Box>
    );
  };
  
  // Render differential comparison matrix
  const renderDifferentialMatrix = () => {
    if (!differentialMatrix) {
      return (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography color="text.secondary">
            No differential diagnoses available in the current conversation.
          </Typography>
        </Box>
      );
    }
    
    return (
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>Differential Comparison</Typography>
          <Tooltip title={copySuccess ? "Copied!" : "Copy to clipboard"}>
            <Button 
              startIcon={copySuccess ? <CheckCircleIcon /> : <ContentCopyIcon />}
              size="small" 
              onClick={copyMatrixToClipboard}
              color={copySuccess ? "success" : "primary"}
            >
              {copySuccess ? "Copied" : "Copy"}
            </Button>
          </Tooltip>
        </Box>
        
        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Diagnosis</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>ICD-10</TableCell>
                {differentialMatrix.features.map(feature => (
                  <TableCell key={feature.name} sx={{ fontWeight: 'bold' }}>{feature.name}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {differentialMatrix.diagnoses.map((diagnosis) => (
                <TableRow 
                  key={diagnosis.name}
                  sx={{
                    backgroundColor: diagnosis.isPrimary 
                      ? theme.palette.mode === 'dark' 
                        ? 'rgba(25, 118, 210, 0.15)' 
                        : 'rgba(25, 118, 210, 0.08)'
                      : 'inherit'
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      {diagnosis.isPrimary && (
                        <Chip 
                          label="Primary" 
                          size="small" 
                          color="primary" 
                          sx={{ mr: 1, height: 20, fontSize: '0.7rem' }} 
                        />
                      )}
                      {diagnosis.name}
                    </Box>
                  </TableCell>
                  <TableCell>{diagnosis.icd10Code || '-'}</TableCell>
                  {differentialMatrix.features.map(feature => (
                    <TableCell key={`${diagnosis.name}-${feature.name}`}>
                      {feature.values[diagnosis.name] || '-'}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    );
  };
  
  // Get confidence data for a message
  const getConfidenceData = (msg) => {
    if (msg.role !== 'assistant') return null;
    
    const confidence = calculateConfidence(msg);
    let icon, color;
    
    switch (confidence.score) {
      case 'High':
        icon = <CheckCircleIcon fontSize="small" />;
        color = 'success';
        break;
      case 'Low':
        icon = <ErrorIcon fontSize="small" />;
        color = 'error';
        break;
      default:
        icon = <WarningIcon fontSize="small" />;
        color = 'warning';
    }
    
    return { confidence, icon, color };
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
      {/* Chat header with controls */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'flex-end',
        p: 1,
        borderBottom: '1px solid',
        borderColor: 'divider',
        gap: 1
      }}>
        {messages.length > 0 && (
          <>
            <Tooltip title="Clinical Timeline">
              <IconButton 
                onClick={() => {
                  setShowTimeline(!showTimeline);
                  setShowDifferentialMatrix(false);
                }} 
                color={showTimeline ? "primary" : "default"}
                size="small"
              >
                <TimelineIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Differential Comparison">
              <IconButton 
                onClick={() => {
                  setShowDifferentialMatrix(!showDifferentialMatrix);
                  setShowTimeline(false);
                }}
                color={showDifferentialMatrix ? "primary" : "default"}
                size="small"
                disabled={!differentialMatrix}
              >
                <CompareIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            
            <Tooltip title="Export conversation">
              <IconButton onClick={handleExportChat} size="small">
                <FileDownloadIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </>
        )}
      </Box>

      {/* Main content area with possible side panel */}
      <Box sx={{ display: 'flex', flexGrow: 1, overflow: 'hidden' }}>
        {/* Messages area */}
        <Box 
          ref={messagesContainerRef}
          sx={{ 
            flexGrow: 1, 
            overflow: 'auto', 
            p: 2.5,
            backgroundColor: theme.palette.mode === 'dark' ? '#121212' : '#f8fafc',
            backgroundImage: theme.palette.mode === 'dark' 
              ? 'radial-gradient(#2a2a2a 1px, transparent 1px)'
              : 'radial-gradient(#e1ebf5 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        >
          {messages.length === 0 ? (
            <Box sx={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center', 
              height: '100%',
              opacity: 0.8,
              px: 3
            }}>
              <Box
                component="img"
                src="/logo192.png"
                alt="HealthAssist Pro Logo"
                sx={{ width: 80, height: 80, mb: 3, opacity: 0.8 }}
              />
              <Typography variant="h5" color="primary.main" gutterBottom fontWeight="bold" textAlign="center">
                Welcome to HealthAssist Pro
              </Typography>
              <Typography variant="body1" color="text.secondary" textAlign="center">
                Describe symptoms or ask clinical questions to get started.
              </Typography>
              
              <SuggestionChips onSelect={handleSuggestionSelect} />
            </Box>
          ) : (
            messages.map(msg => {
              // Get confidence data for assistant messages
              const confidenceData = getConfidenceData(msg);
              
              return (
                <Box key={msg.id}>
                  <MessageBubble 
                    data={msg} 
                    isUser={msg.role === 'user'} 
                  />
                  
                  {/* Add confidence badge for assistant messages */}
                  {confidenceData && (
                    <Tooltip title={`${confidenceData.confidence.score} confidence: ${confidenceData.confidence.reason}`}>
                      <Chip
                        icon={confidenceData.icon}
                        label={`${confidenceData.confidence.score} Confidence`}
                        color={confidenceData.color}
                        size="small"
                        sx={{ ml: 6.5, mb: 2, fontSize: '0.7rem' }}
                      />
                    </Tooltip>
                  )}
                </Box>
              );
            })
          )}
          
          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}>
              <Paper elevation={1} sx={{ 
                p: 2, 
                borderRadius: 1,
                display: 'inline-flex', 
                alignItems: 'center',
                border: '1px solid',
                borderColor: 'divider',
              }}>
                <CircularProgress size={20} color="primary" sx={{ mr: 1.5 }} />
                <Typography variant="body2" color="text.secondary">Processing your request...</Typography>
              </Paper>
            </Box>
          )}
          <div ref={messagesEndRef} />
          
          {/* Scroll to bottom button */}
          {hasNewMessages && (
            <Tooltip title="Scroll to bottom">
              <Fade in={hasNewMessages}>
                <IconButton
                  color="primary"
                  size="small"
                  onClick={handleScrollToBottom}
                  sx={{
                    position: 'absolute',
                    bottom: 90,
                    right: 20,
                    backgroundColor: theme.palette.background.paper,
                    boxShadow: 2,
                    borderRadius: 1,
                    border: '1px solid',
                    borderColor: 'divider',
                    p: 0.8,
                    '&:hover': {
                      backgroundColor: theme.palette.mode === 'dark' 
                        ? 'rgba(255, 255, 255, 0.05)'
                        : 'rgba(25, 118, 210, 0.08)',
                    }
                  }}
                >
                  <KeyboardArrowDownIcon fontSize="small" />
                </IconButton>
              </Fade>
            </Tooltip>
          )}
        </Box>

        {/* Side panels */}
        <Drawer
          variant="persistent"
          anchor="right"
          open={showTimeline || showDifferentialMatrix}
          sx={{
            width: 320,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: 320,
              boxSizing: 'border-box',
              height: 'auto',
              position: 'relative',
              border: 'none',
              borderLeft: '1px solid',
              borderColor: 'divider',
            },
          }}
        >
          <Box sx={{ 
            p: 1, 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {showTimeline ? 'Clinical Timeline' : 'Differential Analysis'}
            </Typography>
            <IconButton 
              size="small" 
              onClick={() => {
                setShowTimeline(false);
                setShowDifferentialMatrix(false);
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
          
          {showTimeline && renderTimeline()}
          {showDifferentialMatrix && renderDifferentialMatrix()}
        </Drawer>
      </Box>

      <Divider />

      {/* Input Area */}
      <Box sx={{ 
        p: 2, 
        bgcolor: 'background.paper', 
        display: 'flex', 
        alignItems: 'flex-end',
        borderTop: '1px solid',
        borderColor: 'divider',
      }}>
        <ImageUploader 
          setImage={setImage} 
          setImagePreview={setImagePreview} 
          imagePreview={imagePreview} 
        />
        
        <TextField
          fullWidth
          multiline
          inputRef={inputRef}
          maxRows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Describe symptoms or ask a clinical question..."
          variant="outlined"
          size="medium"
          disabled={loading}
          sx={{ 
            mr: 1.5,
            '& .MuiOutlinedInput-root': {
              borderRadius: 1,
              fontSize: '0.95rem',
              py: 1.2,
              px: 1.5,
              transition: 'all 0.2s',
              backgroundColor: theme.palette.mode === 'dark' ? '#2d2d2d' : '#f8fafc',
              '&.Mui-focused': {
                borderColor: 'primary.main',
              }
            }
          }}
          InputProps={{
            endAdornment: loading && (
              <InputAdornment position="end">
                <CircularProgress size={20} />
              </InputAdornment>
            )
          }}
        />
        
        <IconButton 
          color="primary" 
          onClick={handleSend} 
          disabled={loading || (!message.trim() && !image)}
          sx={{ 
            backgroundColor: 'primary.main', 
            color: 'white',
            p: 1.5,
            borderRadius: 1,
            '&:hover': { 
              backgroundColor: 'primary.dark',
            },
            '&.Mui-disabled': { 
              backgroundColor: theme.palette.mode === 'dark' ? '#333' : '#e0e0e0', 
              color: theme.palette.mode === 'dark' ? '#555' : '#9e9e9e'
            }
          }}
        >
          <SendIcon />
        </IconButton>
      </Box>
    </Box>
  );
};

export default ChatWindow;