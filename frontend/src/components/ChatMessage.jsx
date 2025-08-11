import React from 'react';
import { Box, Typography, Paper, Avatar, useTheme } from '@mui/material';
import ReactMarkdown from 'react-markdown';
import DiagnosisCard from './DiagnosisCard';
import PersonIcon from '@mui/icons-material/Person';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import ErrorIcon from '@mui/icons-material/Error';
import { format } from 'date-fns';

const MessageBubble = ({ data, isUser }) => {
  const theme = useTheme();
  
  const formatTime = (timestamp) => {
    try {
      return format(new Date(timestamp), 'h:mm a');
    } catch (e) {
      return '';
    }
  };
  
  return (
    <Box 
      sx={{ 
        display: 'flex', 
        flexDirection: isUser ? 'row-reverse' : 'row',
        mb: 2,
        px: 1
      }}
    >
      <Avatar
        sx={{
          bgcolor: isUser ? 'primary.main' : 'secondary.light',
          width: 36,
          height: 36,
          mt: 0.5
        }}
      >
        {isUser ? <PersonIcon /> : <MedicalServicesIcon />}
        {data.role === 'error' && <ErrorIcon />}
      </Avatar>
      
      <Box
        sx={{
          maxWidth: '85%',
          mx: 1.5
        }}
      >
        <Paper
          elevation={0}
          sx={{
            p: 2,
            borderRadius: 1,
            backgroundColor: isUser 
              ? theme.palette.mode === 'dark' 
                ? 'rgba(25, 118, 210, 0.15)' 
                : 'rgba(25, 118, 210, 0.08)'
              : data.role === 'error'
                ? theme.palette.mode === 'dark'
                  ? 'rgba(211, 47, 47, 0.15)'
                  : 'rgba(211, 47, 47, 0.08)'
                : theme.palette.mode === 'dark'
                  ? 'rgba(0, 0, 0, 0.2)'
                  : 'rgba(0, 0, 0, 0.03)',
            borderRadius: 1,
            border: '1px solid',
            borderColor: isUser
              ? theme.palette.mode === 'dark'
                ? 'rgba(25, 118, 210, 0.3)'
                : 'rgba(25, 118, 210, 0.15)'
              : theme.palette.mode === 'dark'
                ? 'rgba(255, 255, 255, 0.1)'
                : 'rgba(0, 0, 0, 0.08)',
          }}
        >
          {data.content && (
            <Box sx={{ typography: 'body1' }}>
              <ReactMarkdown>{data.content}</ReactMarkdown>
            </Box>
          )}
          
          {data.imageUrl && (
            <Box 
              component="img"
              src={data.imageUrl}
              alt="Uploaded image"
              sx={{
                maxWidth: '100%',
                maxHeight: 300,
                borderRadius: 1,
                mt: data.content ? 2 : 0
              }}
            />
          )}
          
          {data.data && (
            <DiagnosisCard 
              diagnosis={data.data.primaryDiagnosis}
              differential={data.data.differentialDiagnoses}
              steps={data.data.recommendedNextSteps}
            />
          )}
        </Paper>
        
        <Typography 
          variant="caption" 
          color="text.secondary"
          sx={{ 
            display: 'block', 
            textAlign: isUser ? 'right' : 'left',
            mt: 0.5,
            ml: isUser ? 0 : 1,
            mr: isUser ? 1 : 0
          }}
        >
          {formatTime(data.timestamp)}
        </Typography>
      </Box>
    </Box>
  );
};

export default MessageBubble;