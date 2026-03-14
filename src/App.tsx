
import { useState } from 'react';
import { ThemeProvider, createTheme, Box, Typography, TextField, Button, Paper, GlobalStyles, IconButton, Input } from '@mui/material';
import { motion } from 'framer-motion';
import PhotoCamera from '@mui/icons-material/PhotoCamera';
import styled from '@emotion/styled';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#E0B0FF', // A soft, stylish purple
    },
    secondary: {
      main: '#F48FB1', // A gentle pink
    },
    background: {
      default: '#1a1a1a',
      paper: 'rgba(40, 40, 40, 0.7)',
    },
    text: {
      primary: '#ffffff',
      secondary: '#b3b3b3',
    },
  },
  typography: {
    fontFamily: '"Manrope", sans-serif',
    h3: {
      fontWeight: 700,
      letterSpacing: '0.1rem',
    },
    body1: {
      fontSize: '1.1rem',
    },
  },
});

const Background = styled('div')({
  position: 'absolute',
  width: '100%',
  height: '100%',
  top: 0,
  left: 0,
  zIndex: -1,
  overflow: 'hidden',
  background: 'linear-gradient(45deg, #23074d, #cc5333)',
});

const InputFile = styled('input')({
  display: 'none',
});

const App = () => {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [image, setImage] = useState<string | null>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImage(e.target?.result as string);
      };
      reader.readAsDataURL(event.target.files[0]);
    }
  };

  const handleSubmit = () => {
    console.log(`Height: ${height} cm, Weight: ${weight} kg`);
    // AI 스타일 분석 로직 추가 예정
  };

  return (
    <ThemeProvider theme={darkTheme}>
      <GlobalStyles styles={{
        body: { backgroundColor: darkTheme.palette.background.default, color: darkTheme.palette.text.primary },
        '#root': {
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }
      }} />
      <Background />
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7 }}>
        <Paper elevation={12} sx={{ p: { xs: 3, sm: 5 }, borderRadius: 4, backdropFilter: 'blur(10px)', maxWidth: 450, textAlign: 'center' }}>
          <Typography variant="h3" gutterBottom sx={{ mb: 4 }}>
            Personal Stylist
          </Typography>

          <Box sx={{ mb: 4, width: 150, height: 150, m: 'auto', borderRadius: '50%', border: `2px dashed ${darkTheme.palette.primary.main}`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: image ? `url(${image}) center/cover` : 'transparent' }}>
            {!image && (
              <label htmlFor="icon-button-file">
                <InputFile accept="image/*" id="icon-button-file" type="file" onChange={handleImageUpload} />
                <IconButton color="primary" aria-label="upload picture" component="span">
                  <PhotoCamera sx={{ fontSize: 60 }} />
                </IconButton>
              </label>
            )}
          </Box>
          
          <Typography variant="body1" sx={{mb: 2, color: 'text.secondary'}}>
            사진을 업로드하고 신체 정보를 입력하세요.<br/>AI가 당신에게 꼭 맞는 스타일을 찾아드립니다.
          </Typography>

          <Box component="form" noValidate autoComplete="off">
            <TextField
              fullWidth
              required
              variant="filled"
              label="키 (cm)"
              type="number"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              sx={{ mb: 3 }}
            />
            <TextField
              fullWidth
              required
              variant="filled"
              label="몸무게 (kg)"
              type="number"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              sx={{ mb: 4 }}
            />
            <Button
              fullWidth
              variant="contained"
              color="primary"
              size="large"
              onClick={handleSubmit}
              sx={{ py: 1.5, fontWeight: 'bold', fontSize: '1.2rem', borderRadius: 2, boxShadow: `0 0 20px ${darkTheme.palette.primary.main}` }}
            >
              스타일 분석하기
            </Button>
          </Box>
        </Paper>
      </motion.div>
    </ThemeProvider>
  );
};

export default App;
