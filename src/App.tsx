import { useState, useEffect, useCallback } from 'react';
import { ThemeProvider, createTheme, Box, Typography, Grid, CircularProgress, Alert } from '@mui/material';
import Scheduler from './components/Scheduler';
import NewsCard from './components/NewsCard';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#90caf9',
    },
    background: {
      default: '#121212',
      paper: '#1e1e1e',
    },
  },
  typography: {
    fontFamily: 'Noto Sans KR, Roboto, Arial, sans-serif',
    h4: {
      fontWeight: 700,
      color: '#ffffff',
    },
    h5: {
      fontWeight: 500,
    },
  },
});

const GNEWS_API_KEY = import.meta.env.VITE_GNEWS_API_KEY;
const GNEWS_API_URL = `https://gnews.io/api/v4/search?`;

interface Article {
  title: string;
  description: string;
  content: string;
  url: string;
  image: string;
  publishedAt: string;
  source: {
    name: string;
    url: string;
  };
}

const App = () => {
  const [topic, setTopic] = useState('technology');
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchNews = useCallback(async () => {
    setLoading(true);
    setError(null);

    if (!GNEWS_API_KEY || GNEWS_API_KEY === 'YOUR_GNEWS_API_KEY') {
      setError('GNews API 키가 설정되지 않았습니다. .env.local 파일 또는 Cloudflare 환경 변수를 확인해주세요.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${GNEWS_API_URL}q=${topic}&lang=ko&apikey=${GNEWS_API_KEY}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`GNews API Error: ${response.status} ${response.statusText} - ${errorData.errors.join(', ')}`);
      }
      const data = await response.json();
      setArticles(data.articles || []);
      setLastUpdated(new Date());
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('알 수 없는 오류가 발생했습니다.');
      }
    } finally {
      setLoading(false);
    }
  }, [topic]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  return (
    <ThemeProvider theme={darkTheme}>
      <Box sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom align="center">
          AI 뉴스 요약 자동화
        </Typography>
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Scheduler
              topic={topic}
              onTopicChange={setTopic}
              onRefresh={fetchNews}
              loading={loading}
              lastUpdated={lastUpdated}
            />
          </Grid>
          <Grid item xs={12} md={8}>
            {error && <Alert severity="error">{error}</Alert>}
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <Grid container spacing={3}>
                {articles.map((article, index) => (
                  <Grid item xs={12} sm={6} md={6} key={index}>
                    <NewsCard article={article} />
                  </Grid>
                ))}
              </Grid>
            )}
          </Grid>
        </Grid>
      </Box>
    </ThemeProvider>
  );
};

export default App;
