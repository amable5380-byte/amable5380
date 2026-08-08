import { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Typography, Button, IconButton, Paper } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

type Direction = 'left' | 'right' | 'up' | 'down';

type TileData = {
  id: number;
  value: number;
  row: number;
  col: number;
  justMerged?: boolean;
};

const GRID_SIZE = 4;
const BOARD_PADDING = 8;
const GAP = 8;
const CELL = 74;
const BOARD_SIZE = BOARD_PADDING * 2 + CELL * GRID_SIZE + GAP * (GRID_SIZE - 1);
const BEST_SCORE_KEY = 'game2048_best';

let idCounter = 1;
const nextId = () => idCounter++;

const TILE_COLORS: Record<number, { bg: string; color: string }> = {
  2: { bg: '#3a3550', color: '#eee6ff' },
  4: { bg: '#4a4166', color: '#eee6ff' },
  8: { bg: '#8a5cbf', color: '#fff' },
  16: { bg: '#a05cd0', color: '#fff' },
  32: { bg: '#c25ce0', color: '#fff' },
  64: { bg: '#e05ce0', color: '#fff' },
  128: { bg: '#e0b0ff', color: '#2a2a2a' },
  256: { bg: '#f0a8ff', color: '#2a2a2a' },
  512: { bg: '#f48fb1', color: '#2a2a2a' },
  1024: { bg: '#ffd166', color: '#2a2a2a' },
  2048: { bg: '#ffe066', color: '#2a2a2a' },
};

const getTileColor = (value: number) => TILE_COLORS[value] ?? { bg: '#ffcf5c', color: '#2a2a2a' };

const emptyCells = (tiles: TileData[]): { row: number; col: number }[] => {
  const occupied = new Set(tiles.map((t) => `${t.row}-${t.col}`));
  const cells: { row: number; col: number }[] = [];
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      if (!occupied.has(`${row}-${col}`)) cells.push({ row, col });
    }
  }
  return cells;
};

const spawnTile = (tiles: TileData[]): TileData[] => {
  const candidates = emptyCells(tiles);
  if (candidates.length === 0) return tiles;
  const cell = candidates[Math.floor(Math.random() * candidates.length)];
  const value = Math.random() < 0.9 ? 2 : 4;
  return [...tiles, { id: nextId(), value, row: cell.row, col: cell.col }];
};

const createInitialTiles = (): TileData[] => {
  let tiles: TileData[] = [];
  tiles = spawnTile(tiles);
  tiles = spawnTile(tiles);
  return tiles;
};

const applyMove = (tiles: TileData[], direction: Direction) => {
  const isHorizontal = direction === 'left' || direction === 'right';
  const reverse = direction === 'right' || direction === 'down';
  const result: TileData[] = [];
  let scoreGained = 0;

  for (let i = 0; i < GRID_SIZE; i++) {
    const line = tiles
      .filter((t) => (isHorizontal ? t.row === i : t.col === i))
      .sort((a, b) => {
        const posA = isHorizontal ? a.col : a.row;
        const posB = isHorizontal ? b.col : b.row;
        return reverse ? posB - posA : posA - posB;
      });

    const merged: TileData[] = [];
    let skipNext = false;
    for (let j = 0; j < line.length; j++) {
      if (skipNext) {
        skipNext = false;
        continue;
      }
      const cur = line[j];
      const next = line[j + 1];
      if (next && next.value === cur.value) {
        const newValue = cur.value * 2;
        merged.push({ ...cur, value: newValue, justMerged: true });
        scoreGained += newValue;
        skipNext = true;
      } else {
        merged.push({ ...cur, justMerged: false });
      }
    }

    merged.forEach((t, idx) => {
      const pos = reverse ? GRID_SIZE - 1 - idx : idx;
      if (isHorizontal) t.col = pos;
      else t.row = pos;
    });

    result.push(...merged);
  }

  const key = (t: TileData) => `${t.row},${t.col},${t.value}`;
  const before = tiles.map(key).sort().join('|');
  const after = result.map(key).sort().join('|');
  const moved = before !== after;

  return { tiles: result, scoreGained, moved };
};

const isGameOver = (tiles: TileData[]): boolean => {
  if (tiles.length < GRID_SIZE * GRID_SIZE) return false;
  const grid: number[][] = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
  tiles.forEach((t) => (grid[t.row][t.col] = t.value));
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const value = grid[row][col];
      if (col < GRID_SIZE - 1 && grid[row][col + 1] === value) return false;
      if (row < GRID_SIZE - 1 && grid[row + 1][col] === value) return false;
    }
  }
  return true;
};

type Game2048Props = {
  onExit: () => void;
};

const Game2048 = ({ onExit }: Game2048Props) => {
  const [tiles, setTiles] = useState<TileData[]>(() => createInitialTiles());
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => {
    const saved = localStorage.getItem(BEST_SCORE_KEY);
    return saved ? parseInt(saved, 10) : 0;
  });
  const [gameOver, setGameOver] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const move = useCallback(
    (direction: Direction) => {
      setTiles((prevTiles) => {
        if (gameOver) return prevTiles;
        const { tiles: movedTiles, scoreGained, moved } = applyMove(prevTiles, direction);
        if (!moved) return prevTiles;

        const withSpawn = spawnTile(movedTiles);

        setScore((s) => {
          const newScore = s + scoreGained;
          setBest((b) => {
            if (newScore > b) {
              localStorage.setItem(BEST_SCORE_KEY, String(newScore));
              return newScore;
            }
            return b;
          });
          return newScore;
        });

        if (isGameOver(withSpawn)) setGameOver(true);

        return withSpawn;
      });
    },
    [gameOver],
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const map: Record<string, Direction> = {
        ArrowLeft: 'left',
        ArrowRight: 'right',
        ArrowUp: 'up',
        ArrowDown: 'down',
      };
      const direction = map[e.key];
      if (direction) {
        e.preventDefault();
        move(direction);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [move]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    const threshold = 24;
    if (Math.max(absX, absY) > threshold) {
      if (absX > absY) move(dx > 0 ? 'right' : 'left');
      else move(dy > 0 ? 'down' : 'up');
    }
    touchStart.current = null;
  };

  const handleRestart = () => {
    idCounter = 1;
    setTiles(createInitialTiles());
    setScore(0);
    setGameOver(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Paper elevation={12} sx={{ p: { xs: 3, sm: 4 }, borderRadius: 4, backdropFilter: 'blur(10px)', maxWidth: 420, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <IconButton onClick={onExit} aria-label="뒤로가기" color="primary">
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: '0.05rem' }}>
            2048
          </Typography>
          <IconButton onClick={handleRestart} aria-label="다시하기" color="primary">
            <RestartAltIcon />
          </IconButton>
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mb: 3 }}>
          <Box sx={{ px: 2.5, py: 1, borderRadius: 2, bgcolor: 'rgba(224, 176, 255, 0.12)', minWidth: 90 }}>
            <Typography variant="caption" color="text.secondary">SCORE</Typography>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>{score}</Typography>
          </Box>
          <Box sx={{ px: 2.5, py: 1, borderRadius: 2, bgcolor: 'rgba(244, 143, 177, 0.12)', minWidth: 90 }}>
            <Typography variant="caption" color="text.secondary">BEST</Typography>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>{best}</Typography>
          </Box>
        </Box>

        <Box
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          sx={{
            position: 'relative',
            width: BOARD_SIZE,
            height: BOARD_SIZE,
            mx: 'auto',
            borderRadius: 3,
            bgcolor: 'rgba(255, 255, 255, 0.04)',
            touchAction: 'none',
            userSelect: 'none',
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
            const row = Math.floor(idx / GRID_SIZE);
            const col = idx % GRID_SIZE;
            return (
              <Box
                key={`bg-${row}-${col}`}
                sx={{
                  position: 'absolute',
                  top: BOARD_PADDING + row * (CELL + GAP),
                  left: BOARD_PADDING + col * (CELL + GAP),
                  width: CELL,
                  height: CELL,
                  borderRadius: 2,
                  bgcolor: 'rgba(255, 255, 255, 0.05)',
                }}
              />
            );
          })}

          <AnimatePresence>
            {tiles.map((tile) => {
              const { bg, color } = getTileColor(tile.value);
              return (
                <motion.div
                  key={tile.id}
                  layout
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{
                    scale: tile.justMerged ? [1, 1.15, 1] : 1,
                    opacity: 1,
                    top: BOARD_PADDING + tile.row * (CELL + GAP),
                    left: BOARD_PADDING + tile.col * (CELL + GAP),
                  }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  style={{
                    position: 'absolute',
                    width: CELL,
                    height: CELL,
                    borderRadius: 8,
                    background: bg,
                    color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: tile.value >= 1024 ? 22 : tile.value >= 128 ? 26 : 30,
                  }}
                >
                  {tile.value}
                </motion.div>
              );
            })}
          </AnimatePresence>

          <AnimatePresence>
            {gameOver && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 12,
                  background: 'rgba(20, 20, 20, 0.75)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 16,
                }}
              >
                <Typography variant="h5" sx={{ fontWeight: 700, color: '#fff' }}>
                  게임 오버!
                </Typography>
                <Button variant="contained" color="primary" onClick={handleRestart}>
                  다시하기
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </Box>

        <Typography variant="body2" sx={{ mt: 2.5, color: 'text.secondary' }}>
          방향키 또는 스와이프로 타일을 움직여 같은 숫자를 합쳐보세요.
        </Typography>
      </Paper>
    </motion.div>
  );
};

export default Game2048;
