import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const ClinicalTimeline = ({ events }) => {
  if (!events || events.length === 0) {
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
      <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>Clinical Timeline</Typography>
      <Box sx={{ position: 'relative', ml: 1.5, borderLeft: '2px solid', borderColor: 'divider', pl: 3 }}>
        {events.map((event) => (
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

export default ClinicalTimeline;