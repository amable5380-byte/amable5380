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

const gratitudePrompts = [
  "오늘 아침, 상쾌한 공기를 마실 수 있어서 감사합니다.",
  "맛있는 점심을 먹고 힘을 낼 수 있었음에 감사합니다.",
  "친절한 동료 덕분에 오늘 하루도 즐겁게 일할 수 있었습니다.",
  "퇴근 후, 편안한 집에서 쉴 수 있다는 사실에 감사합니다.",
  "잠들기 전, 오늘 하루 무사히 보냈음에 감사합니다.",
  "사랑하는 가족들과 함께 시간을 보낼 수 있어서 행복합니다.",
  "좋은 음악을 들으며 마음의 여유를 찾을 수 있었습니다.",
  "오랜 친구와 통화하며 즐거운 대화를 나눌 수 있어 감사합니다.",
  "오늘 본 영화가 마음에 큰 울림을 주었습니다.",
  "산책하며 마주친 아름다운 풍경에 감사합니다.",
  "새로운 것을 배울 수 있는 기회가 있었음에 감사합니다.",
  "건강하게 하루를 보낼 수 있음에 감사합니다."
];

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

  const autoAddEntry = () => {
    const randomIndex = Math.floor(Math.random() * gratitudePrompts.length);
    const randomGratitude = gratitudePrompts[randomIndex];
    const newGratitude: GratitudeEntry = {
      id: Date.now(),
      text: randomGratitude,
      date: new Date().toLocaleDateString('ko-KR'),
    };
    setEntries([newGratitude, ...entries]);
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
            AI 감사일기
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
          <Grid container spacing={2}>
            <Grid item xs={6}>
                <Button
                    fullWidth
                    variant="contained"
                    color="primary"
                    onClick={addEntry}
                    sx={{ py: 1.5, fontWeight: 'bold', letterSpacing: '0.1rem' }}
                >
                    감사 추가하기
                </Button>
            </Grid>
            <Grid item xs={6}>
                <Button
                    fullWidth
                    variant="outlined"
                    color="secondary"
                    onClick={autoAddEntry}
                    sx={{ py: 1.5, fontWeight: 'bold', letterSpacing: '0.1rem' }}
                >
                    자동 작성
                </Button>
            </Grid>
          </Grid>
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
