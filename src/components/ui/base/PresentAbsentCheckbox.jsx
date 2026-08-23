// components/ui/base/PresentAbsentCheckbox.jsx

import React from 'react';
import { Box, styled } from "@mui/material";

const StatusBox = styled(Box)(({ isPresent, selected }) => ({
  width: 40,
  height: 30,
  borderRadius: 0,
  border: selected ? (isPresent ? '1px solid var(--color-primary)' : '1px solid var(--color-red-600-alt4)') : 'var(--color-surface)',
  backgroundColor: selected ? (isPresent ? 'var(--color-primary)' : 'var(--color-red-600-alt4)') : 'var(--color-surface)',
  color: 'var(--color-surface)',
  fontWeight: 600,
  fontSize: '14px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  transition: 'all 0.2s ease',
  userSelect: 'none',

  '&:hover': {
    border: selected ? (isPresent ? '1px solid var(--color-primary)' : '1px solid var(--color-red-600-alt4)') : 'var(--color-surface)',
    backgroundColor: selected ? (isPresent ? 'var(--color-primary)' : 'var(--color-red-600-alt4)') : 'var(--color-surface)',
    color: 'var(--color-surface)',
  },
}));

const PresentAbsentCheckbox = ({ value, onChange }) => {
  const isPresent = value === 'P';

  return (
    <Box sx={{ display: 'flex', border: isPresent ? '1px solid var(--color-primary)' : '1px solid var(--color-red-600-alt4)', width: 'fit-content' }}>
      {/* Present Button */}
      <StatusBox
        isPresent={true}
        selected={isPresent}
        onClick={() => onChange('P')}
      >
        P
      </StatusBox>

      {/* Absent Button */}
      <StatusBox
        isPresent={false}
        selected={!isPresent}
        onClick={() => onChange('A')}
      >
        A
      </StatusBox>
    </Box>
  );
};

export default PresentAbsentCheckbox;
