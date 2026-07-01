import { Box } from '@mui/material';
import { motion } from 'framer-motion';

const GlassCard = ({ children, sx = {}, hover = false, delay = 0, as = motion.div, ...rest }) => (
  <Box
    component={as}
    initial={{ opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-8%' }}
    transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
    whileHover={hover ? { y: -4 } : undefined}
    sx={{
      background: 'var(--glass-bg)',
      backdropFilter: 'var(--glass-blur)',
      WebkitBackdropFilter: 'var(--glass-blur)',
      border: '1px solid var(--glass-border)',
      borderRadius: 'var(--radius-lg)',
      boxShadow: 'var(--shadow-md)',
      transition: 'box-shadow 250ms cubic-bezier(0.16,1,0.3,1), border-color 250ms',
      '&:hover': hover
        ? { borderColor: 'var(--glass-border-strong)', boxShadow: 'var(--shadow-lg)' }
        : undefined,
      ...sx,
    }}
    {...rest}
  >
    {children}
  </Box>
);

export default GlassCard;
