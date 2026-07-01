import { Box, Skeleton, Stack } from '@mui/material';

export const TableSkeleton = ({ rows = 6, cols = 5 }) => (
  <Stack spacing={1.2} sx={{ p: 2 }}>
    {Array.from({ length: rows }).map((_, r) => (
      <Stack key={r} direction="row" spacing={2} alignItems="center">
        {Array.from({ length: cols }).map((__, c) => (
          <Skeleton
            key={c}
            variant="rounded"
            height={28}
            sx={{
              flex: c === 0 ? '0 0 60px' : 1,
              borderRadius: '8px',
              bgcolor: 'var(--glass-bg-light)',
            }}
          />
        ))}
      </Stack>
    ))}
  </Stack>
);

export const CardSkeleton = ({ count = 4 }) => (
  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 3 }}>
    {Array.from({ length: count }).map((_, i) => (
      <Skeleton
        key={i}
        variant="rounded"
        height={140}
        sx={{ borderRadius: 'var(--radius-lg)', bgcolor: 'var(--glass-bg-light)' }}
      />
    ))}
  </Box>
);

export default TableSkeleton;
