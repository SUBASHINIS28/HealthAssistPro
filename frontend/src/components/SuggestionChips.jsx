import React from 'react';
import { Box, Chip, Typography, useTheme } from '@mui/material';

const suggestions = [
  "What are symptoms of diabetes?",
  "Interpret my blood test results",
  "I have severe headache and fever",
  "Chest pain and shortness of breath",
  "Common causes of lower back pain",
  "When should I see a doctor for stomach pain?"
];

const SuggestionChips = ({ onSelect }) => {
  const theme = useTheme();
  
  return (
    <Box sx={{ mb: 3, mt: 1, textAlign: 'center' }}>
      <Typography 
        variant="body2" 
        color="text.secondary" 
        sx={{ mb: 1, fontWeight: 500 }}
      >
        Try asking about:
      </Typography>
      <Box sx={{ 
        display: 'flex', 
        flexWrap: 'wrap', 
        gap: 1, 
        justifyContent: 'center' 
      }}>
        {suggestions.map((suggestion) => (
          <Chip
            key={suggestion}
            label={suggestion}
            onClick={() => onSelect(suggestion)}
            sx={{
              borderRadius: 1,
              py: 0.5,
              fontWeight: 500,
              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(25, 118, 210, 0.15)' : 'rgba(25, 118, 210, 0.08)',
              color: 'primary.main',
              border: '1px solid',
              borderColor: theme.palette.mode === 'dark' ? 'rgba(25, 118, 210, 0.3)' : 'rgba(25, 118, 210, 0.2)',
              '&:hover': {
                backgroundColor: theme.palette.mode === 'dark' ? 'rgba(25, 118, 210, 0.25)' : 'rgba(25, 118, 210, 0.15)',
                borderColor: 'primary.main',
              }
            }}
          />
        ))}
      </Box>
    </Box>
  );
};

export default SuggestionChips;