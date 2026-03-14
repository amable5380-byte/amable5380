import { useState, useEffect } from 'react';
import { ThemeProvider, createTheme, Box, Typography, Grid, TextField, Button, Paper, List, ListItem, ListItemText, IconButton, GlobalStyles } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { motion, AnimatePresence } from 'framer-motion';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#BB86FC',
    },
    secondary: {
      main: '#03DAC6',
    },
    background: {
      default: '#121212',
      paper: '#1e1e1e',
    },
    text: {
      primary: '#e0e0e0',
      secondary: '#b3b3b3',
    },
  },
  typography: {
    fontFamily: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif', '"Apple Color Emoji"', '"Segoe UI Emoji"', '"Segoe UI Symbol"'].join(','),
    h4: {
      fontWeight: 700,
      color: '#ffffff',
      letterSpacing: '0.1rem',
    },
    body1: {
      fontSize: '1.1rem',
      lineHeight: 1.6,
    },
  },
});

interface GratitudeEntry {
  id: number;
  text: string;
  date: string;
}

const App = () => {
  const [entries, setEntries] = useState<GratitudeEntry[]>([]);
  const [newEntry, setNewEntry] = useState('');

  useEffect(() => {
    const storedEntries = localStorage.getItem('gratitudeEntries');
    if (storedEntries) {
      setEntries(JSON.parse(storedEntries));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('gratitudeEntries', JSON.stringify(entries));
  }, [entries]);

  const addEntry = () => {
    if (newEntry.trim() === '') return;
    const newGratitude: GratitudeEntry = {
      id: Date.now(),
      text: newEntry,
      date: new Date().toLocaleDateString('ko-KR'),
    };
    setEntries([newGratitude, ...entries]);
    setNewEntry('');
  };

  const deleteEntry = (id: number) => {
    setEntries(entries.filter(entry => entry.id !== id));
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <GlobalStyles styles={{ body: { backgroundColor: darkTheme.palette.background.default } }} />
      <Box sx={{ p: { xs: 2, sm: 4 }, maxWidth: 800, margin: 'auto' }}>
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }}>
          <Typography variant="h4" gutterBottom align="center" sx={{ mb: 4 }}>
            나의 감사일기
          </Typography>
        </motion.div>

        <Paper elevation={3} sx={{ p: 3, mb: 4, bgcolor: 'background.paper', borderRadius: 2 }}>
          <TextField
            fullWidth
            multiline
            rows={4}
            variant="outlined"
            label="오늘 어떤 감사한 일이 있었나요?"
            value={newEntry}
            onChange={(e) => setNewEntry(e.target.value)}
            sx={{
              mb: 2,
              '& .MuiOutlinedInput-root': {
                '&.Mui-focused fieldset': {
                  borderColor: 'primary.main',
                },
              },
            }}
          />
          <Button
            fullWidth
            variant="contained"
            color="primary"
            onClick={addEntry}
            sx={{ py: 1.5, fontWeight: 'bold', letterSpacing: '0.1rem' }}
          >
            감사 추가하기
          </Button>
        </Paper>

        <List>
          <AnimatePresence>
            {entries.map((entry) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100, transition: { duration: 0.3 } }}
                layout
              >
                <ListItem
                  sx={{ bgcolor: 'background.paper', mb: 2, borderRadius: 2, boxShadow: 1 }}
                  secondaryAction={
                    <IconButton edge="end" aria-label="delete" onClick={() => deleteEntry(entry.id)}>
                      <DeleteIcon />
                    </IconButton>
                  }
                >
                  <ListItemText
                    primary={<Typography variant="body1">{entry.text}</Typography>}
                    secondary={entry.date}
                  />
                </ListItem>
              </motion.div>
            ))}
          </AnimatePresence>
        </List>
      </Box>
    </ThemeProvider>
  );
};

export default App;
