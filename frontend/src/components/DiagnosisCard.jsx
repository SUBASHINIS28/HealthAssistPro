import React from 'react';
import { Box, Typography, Chip, Paper, Divider } from '@mui/material';
import MedicalInformationIcon from '@mui/icons-material/MedicalInformation';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';

const DiagnosisCard = ({ diagnosis, differential, steps }) => {
  if (!diagnosis && (!differential || differential.length === 0) && (!steps || steps.length === 0)) {
    return null;
  }
  
  return (
    <Paper elevation={0} 
      sx={{ 
        mt: 2, 
        p: 0, 
        borderRadius: 1,
        border: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden'
      }}
    >
      {diagnosis && (
        <Box sx={{ p: 2, backgroundColor: 'rgba(25, 118, 210, 0.08)' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <MedicalInformationIcon color="primary" sx={{ mr: 1, fontSize: 20 }} />
            <Typography variant="subtitle1" fontWeight="bold" color="primary">
              Primary Diagnosis
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography variant="body1">{diagnosis.name}</Typography>
            {diagnosis.icd10Code && (
              <Chip 
                label={diagnosis.icd10Code} 
                size="small" 
                sx={{ ml: 1, borderRadius: 1 }}
              />
            )}
          </Box>
        </Box>
      )}
      
      {differential && differential.length > 0 && (
        <>
          {diagnosis && <Divider />}
          <Box sx={{ p: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Differential Diagnoses
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.7 }}>
              {differential.map((item, index) => (
                <Chip 
                  key={index} 
                  label={item.name} 
                  size="small" 
                  variant="outlined"
                  sx={{ borderRadius: 1 }}
                />
              ))}
            </Box>
          </Box>
        </>
      )}
      
      {steps && steps.length > 0 && (
        <>
          <Divider />
          <Box sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <MedicalServicesIcon color="primary" sx={{ mr: 1, fontSize: 20 }} />
              <Typography variant="subtitle2" color="primary">
                Recommended Steps
              </Typography>
            </Box>
            <Box component="ol" sx={{ m: 0, pl: 3 }}>
              {steps.map((step, index) => (
                <Typography component="li" key={index} variant="body2">
                  {step.step}
                </Typography>
              ))}
            </Box>
          </Box>
        </>
      )}
    </Paper>
  );
};

export default DiagnosisCard;