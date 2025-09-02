import { Box, Typography, Button } from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';

interface Props {
  onAdd: () => void;
}

export const UserHeader = ({ onAdd }: Props) => {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
      <Typography variant="h5" fontWeight="bold">
        Gestión de usuarios
      </Typography>
      <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={onAdd}
              sx={{ borderRadius: 3 }}
            >
              Nuevo Usuario
            </Button>
    </Box>
  );
};