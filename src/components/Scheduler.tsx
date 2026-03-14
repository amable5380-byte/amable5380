import { Paper, Typography, TextField, Button, Box, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { formatDistanceToNow } from 'date-fns';
import { ko } from 'date-fns/locale';

interface SchedulerProps {
  topic: string;
  onTopicChange: (topic: string) => void;
  onRefresh: () => void;
  loading: boolean;
  lastUpdated: Date | null;
}

const Scheduler = ({ topic, onTopicChange, onRefresh, loading, lastUpdated }: SchedulerProps) => {
  return (
    <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Typography variant="h6" gutterBottom>설정</Typography>
      <TextField
        label="뉴스 주제"
        variant="outlined"
        fullWidth
        value={topic}
        onChange={(e) => onTopicChange(e.target.value)}
        sx={{ mb: 2 }}
      />
      <FormControl fullWidth sx={{ mb: 2 }}>
        <InputLabel>업데이트 주기</InputLabel>
        <Select label="업데이트 주기" defaultValue="every_hour">
          <MenuItem value="every_15_minutes">15분마다</MenuItem>
          <MenuItem value="every_30_minutes">30분마다</MenuItem>
          <MenuItem value="every_hour">1시간마다</MenuItem>
        </Select>
      </FormControl>
      <Box sx={{ flexGrow: 1 }} />
      <Button variant="contained" onClick={onRefresh} disabled={loading}>
        {loading ? '새로고침 중...' : '지금 새로고침'}
      </Button>
      {lastUpdated && (
        <Typography variant="body2" sx={{ mt: 1, textAlign: 'center' }}>
          마지막 업데이트: {formatDistanceToNow(lastUpdated, { addSuffix: true, locale: ko })}
        </Typography>
      )}
    </Paper>
  );
};

export default Scheduler;
