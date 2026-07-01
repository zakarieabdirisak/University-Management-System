import { Box, Container, Stack, Typography, Button, Chip } from '@mui/material';
import { motion } from 'framer-motion';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import PlayCircleOutlineRoundedIcon from '@mui/icons-material/PlayCircleOutlineRounded';
import { useNavigate } from 'react-router-dom';

const floatCards = [
  { label: 'Enrollment confirmed', sub: 'Maya Chen · CS-301', top: '8%', left: '-6%', delay: 0.6 },
  { label: 'GPA trending up', sub: '+0.4 this semester', top: '62%', left: '-10%', delay: 0.9 },
  { label: 'New course added', sub: 'Quantum Computing 401', top: '15%', left: '78%', delay: 1.1 },
  { label: '12 seats remaining', sub: 'Organic Chemistry II', top: '68%', left: '74%', delay: 1.3 },
];

const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <Box
      id="home"
      sx={{
        position: 'relative',
        pt: { xs: 16, md: 22 },
        pb: { xs: 10, md: 14 },
        overflow: 'hidden',
      }}
    >
      <Container maxWidth="lg">
        <Stack alignItems="center" textAlign="center" spacing={3} sx={{ position: 'relative', zIndex: 2 }}>
          <Chip
            component={motion.div}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            label="Built for the modern campus"
            sx={{
              background: 'var(--glass-bg-light)',
              border: '1px solid var(--glass-border)',
              color: 'var(--indigo-400)',
              fontWeight: 600,
              px: 1,
            }}
          />

          <Typography
            component={motion.h1}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            variant="h1"
            sx={{
              fontSize: { xs: '2.6rem', sm: '3.6rem', md: '4.6rem' },
              maxWidth: 880,
              lineHeight: 1.05,
            }}
          >
            university manageent system
          </Typography>

          <Typography
            component={motion.p}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            variant="body1"
            sx={{ color: 'var(--text-secondary)', fontSize: '1.15rem', maxWidth: 560 }}
          >
            Students, teachers, courses, departments, and enrollments 
            and reported in one fast, beautifully
          </Typography>

          <Stack
            component={motion.div}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ pt: 1 }}
          >
            
            <Button
              size="large"
              variant="outlined"
              startIcon={<PlayCircleOutlineRoundedIcon />}
              href="#features"
              sx={{ px: 3.5, py: 1.5, fontSize: '1rem', color: 'var(--text-primary)' }}
            >
              Features
            </Button>
          </Stack>
        </Stack>

        {/* Floating illustration mock */}
        <Box
          component={motion.div}
          initial={{ opacity: 0, y: 60, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          sx={{ position: 'relative', mt: { xs: 8, md: 10 }, maxWidth: 920, mx: 'auto' }}
        >
          <Box
            sx={{
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--glass-border)',
              background: 'var(--glass-bg)',
              backdropFilter: 'var(--glass-blur)',
              boxShadow: 'var(--shadow-lg)',
              p: { xs: 2, md: 3 },
              position: 'relative',
              zIndex: 2,
            }}
          >
            <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
              {['#f87171', '#fbbf24', '#34d399'].map((c) => (
                <Box key={c} sx={{ width: 11, height: 11, borderRadius: '50%', background: c }} />
              ))}
            </Stack>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
                gap: 2,
              }}
            >
              {[
                { label: 'Active students', value: '4,218', grad: 'var(--grad-primary)' },
                { label: 'Faculty members', value: '312', grad: 'var(--grad-cyan)' },
                { label: 'Open enrollments', value: '1,096', grad: 'var(--grad-success)' },
              ].map((stat) => (
                <Box
                  key={stat.label}
                  sx={{
                    p: 2.5,
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--glass-bg-light)',
                    border: '1px solid var(--glass-border)',
                    textAlign: 'left',
                  }}
                >
                  <Box sx={{ width: 30, height: 4, borderRadius: 2, background: stat.grad, mb: 1.5 }} />
                  <Typography variant="h5" className="data-mono" sx={{ fontWeight: 700 }}>
                    {stat.value}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'var(--text-muted)' }}>
                    {stat.label}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {floatCards.map((card) => (
            <Box
              key={card.label}
              component={motion.div}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: [0, -10, 0] }}
              transition={{
                opacity: { duration: 0.6, delay: card.delay },
                y: { duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: card.delay },
              }}
              sx={{
                display: { xs: 'none', lg: 'block' },
                position: 'absolute',
                top: card.top,
                left: card.left,
                zIndex: 3,
                px: 2,
                py: 1.5,
                borderRadius: 'var(--radius-md)',
                background: 'var(--glass-bg)',
                backdropFilter: 'var(--glass-blur)',
                border: '1px solid var(--glass-border)',
                boxShadow: 'var(--shadow-md)',
                minWidth: 190,
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {card.label}
              </Typography>
              <Typography variant="caption" sx={{ color: 'var(--text-muted)' }}>
                {card.sub}
              </Typography>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
};

export default HeroSection;
