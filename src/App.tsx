
import { useEffect, useMemo, useState } from 'react';
import {
  ThemeProvider,
  createTheme,
  type PaletteMode,
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  GlobalStyles,
  IconButton,
  CircularProgress,
  AppBar,
  Toolbar,
  Switch,
} from '@mui/material';
import { motion } from 'framer-motion';
import PhotoCamera from '@mui/icons-material/PhotoCamera';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import styled from '@emotion/styled';
import { storage } from './firebase';
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";

const THEME_STORAGE_KEY = 'colorMode';

const getTheme = (mode: PaletteMode) =>
  createTheme({
    palette: {
      mode,
      primary: {
        main: mode === 'dark' ? '#E0B0FF' : '#8E24AA', // soft purple in dark, deeper purple for contrast in light
      },
      secondary: {
        main: mode === 'dark' ? '#F48FB1' : '#D81B60', // gentle pink in dark, deeper pink for contrast in light
      },
      background: {
        default: mode === 'dark' ? '#1a1a1a' : '#FBF8FD',
        paper: mode === 'dark' ? 'rgba(40, 40, 40, 0.7)' : 'rgba(255, 255, 255, 0.8)',
      },
      text: {
        primary: mode === 'dark' ? '#ffffff' : '#241429',
        secondary: mode === 'dark' ? '#b3b3b3' : '#5c4a63',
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

const Background = styled('div')<{ mode: PaletteMode }>(({ mode }) => ({
  position: 'absolute',
  width: '100%',
  height: '100%',
  top: 0,
  left: 0,
  zIndex: -1,
  overflow: 'hidden',
  background:
    mode === 'dark'
      ? 'linear-gradient(45deg, #23074d, #cc5333)'
      : 'linear-gradient(45deg, #f3e0ff, #ffd9c2)',
}));

const InputFile = styled('input')({
  display: 'none',
});

const App = () => {
  const [mode, setMode] = useState<PaletteMode>(() => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'dark';
  });
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMessage, setUploadMessage] = useState('');

  const theme = useMemo(() => getTheme(mode), [mode]);

  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  }, [mode]);

  const toggleColorMode = () => {
    setMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setImage(event.target.files[0]);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImageUrl(e.target?.result as string);
      };
      reader.readAsDataURL(event.target.files[0]);
    }
  };

  const handleUpload = () => {
    if (image) {
      const storageRef = ref(storage, `images/${image.name}`);
      const uploadTask = uploadBytesResumable(storageRef, image);

      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(progress);
          setUploading(true);
          setUploadMessage(`Uploading: ${progress.toFixed(2)}%`);
        },
        (error) => {
          console.error("Upload failed:", error);
          setUploadMessage('Upload failed!');
          setUploading(false);
        },
        () => {
          getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
            console.log('File available at', downloadURL);
            setUploadMessage('Upload complete!');
            setUploading(false);
          });
        }
      );
    }
  };

  const handleSubmit = () => {
    handleUpload();
    console.log(`Height: ${height} cm, Weight: ${weight} kg`);
    // AI 스타일 분석 로직 추가 예정
  };

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyles styles={{
        body: { backgroundColor: theme.palette.background.default, color: theme.palette.text.primary },
        '#root': {
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
        }
      }} />
      <Background mode={mode} />
      <AppBar
        position="static"
        elevation={0}
        sx={{
          backgroundColor: 'transparent',
          backdropFilter: 'blur(10px)',
          color: 'text.primary',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: '0.05rem' }}>
            Personal Stylist
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Brightness7Icon sx={{ color: mode === 'light' ? 'secondary.main' : 'text.secondary' }} />
            <Switch
              checked={mode === 'dark'}
              onChange={toggleColorMode}
              color="primary"
              inputProps={{ 'aria-label': '다크 모드 전환' }}
            />
            <Brightness4Icon sx={{ color: mode === 'dark' ? 'primary.main' : 'text.secondary' }} />
          </Box>
        </Toolbar>
      </AppBar>
      <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', p: 2 }}>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7 }}>
          <Paper elevation={12} sx={{ p: { xs: 3, sm: 5 }, borderRadius: 4, backdropFilter: 'blur(10px)', maxWidth: 450, textAlign: 'center' }}>
            <Typography variant="h3" gutterBottom sx={{ mb: 4 }}>
              Personal Stylist
            </Typography>

            <Box sx={{ mb: 4, width: 150, height: 150, m: 'auto', borderRadius: '50%', border: `2px dashed ${theme.palette.primary.main}`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: imageUrl ? `url(${imageUrl}) center/cover` : 'transparent' }}>
              {!imageUrl && (
                <label htmlFor="icon-button-file">
                  <InputFile accept="image/*" id="icon-button-file" type="file" onChange={handleImageChange} />
                  <IconButton color="primary" aria-label="upload picture" component="span">
                    <PhotoCamera sx={{ fontSize: 60 }} />
                  </IconButton>
                </label>
              )}
            </Box>

            <Typography variant="body1" sx={{mb: 2, color: 'text.secondary'}}>
              사진을 업로드하고 신체 정보를 입력하세요.<br/>AI가 당신에게 꼭 맞는 스타일을 찾아드립니다.
            </Typography>

            {uploading && (
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <CircularProgress variant="determinate" value={uploadProgress} />
                <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>{uploadMessage}</Typography>
              </Box>
            )}
            {!uploading && uploadMessage && <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{uploadMessage}</Typography>}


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
                sx={{ py: 1.5, fontWeight: 'bold', fontSize: '1.2rem', borderRadius: 2, boxShadow: `0 0 20px ${theme.palette.primary.main}` }}
              >
                스타일 분석하기
              </Button>
            </Box>
          </Paper>
        </motion.div>
      </Box>
    </ThemeProvider>
  );
};

export default App;
