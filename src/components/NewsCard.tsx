import { Card, CardContent, Typography, Link, CardMedia, Box } from '@mui/material';

interface Article {
  title: string;
  description: string;
  url: string;
  image: string;
  source: {
    name: string;
  };
}

interface NewsCardProps {
  article: Article;
}

// A simple function to simulate AI summarization
const summarizeText = (text: string, maxLength: number = 100) => {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substr(0, text.lastIndexOf(' ', maxLength)) + '...';
};

const NewsCard = ({ article }: NewsCardProps) => {
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {article.image && (
        <CardMedia
          component="img"
          height="140"
          image={article.image}
          alt={article.title}
        />
      )}
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography gutterBottom variant="h5" component="div">
          {article.title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {summarizeText(article.description)}
        </Typography>
      </CardContent>
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="caption" color="text.secondary">
          {article.source.name}
        </Typography>
        <Link href={article.url} target="_blank" rel="noopener">
          원문 읽기
        </Link>
      </Box>
    </Card>
  );
};

export default NewsCard;
