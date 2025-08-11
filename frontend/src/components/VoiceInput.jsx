import React, { useState, useEffect } from 'react';
import { IconButton, Tooltip, Box, CircularProgress } from '@mui/material';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';

const VoiceInput = ({ onTranscript, disabled }) => {
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'en-US';
      
      recognitionInstance.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0])
          .map(result => result.transcript)
          .join('');
        
        onTranscript(transcript);
      };
      
      recognitionInstance.onend = () => {
        setIsListening(false);
      };
      
      setRecognition(recognitionInstance);
    }
    
    return () => {
      if (recognition) {
        recognition.stop();
      }
    };
  }, [onTranscript]);

  const toggleListening = () => {
    if (!recognition) return;
    
    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.start();
      setIsListening(true);
    }
  };

  if (!recognition) {
    return null; // Voice recognition not supported
  }

  return (
    <Tooltip title={isListening ? "Stop listening" : "Voice input"}>
      <IconButton 
        onClick={toggleListening} 
        disabled={disabled}
        color={isListening ? "error" : "default"}
        sx={{ 
          position: 'relative',
          '&.Mui-disabled': { 
            opacity: 0.5,
          }
        }}
      >
        {isListening ? (
          <>
            <MicIcon />
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CircularProgress
                size={36}
                thickness={2}
                sx={{
                  color: 'error.main',
                  position: 'absolute',
                }}
              />
            </Box>
          </>
        ) : (
          <MicIcon />
        )}
      </IconButton>
    </Tooltip>
  );
};

export default VoiceInput;