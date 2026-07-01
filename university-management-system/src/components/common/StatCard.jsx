import { useEffect, useRef, useState } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { motion, useInView, animate } from 'framer-motion';

/**
 * StatCard — glass surface with gradient icon chip and an animated count-up value.
 * gradient: one of 'primary' | 'cyan' | 'success' | 'warn' | 'danger'
 */
const gradientMap = {
  primary: 'var(--grad-primary)',
  cyan: 'var(--grad-cyan)',
  success: 'var(--grad-success)',
  warn: 'var(--grad-warn)',
  danger: 'var(--grad-danger)',
};

const CountUp = ({ value, duration = 1.4, format }) => {
  const ref = useRef(null);
  const [display, setDisplay] = useState(0);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value, duration]);

  return (
    <span ref={ref} className="data-mono">
      {format ? format(display) : display.toLocaleString()}
    </span>
  );
};

const StatCard = ({ icon, label, value, gradient = 'primary', suffix = '', delay = 0, format }) => {
  const theme = useTheme();

  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10%' }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -6 }}
      sx={{
        position: 'relative',
        p: 3,
        borderRadius: 'var(--radius-lg)',
        background: 'var(--glass-bg)',
        backdropFilter: 'var(--glass-blur)',
        border: '1px solid var(--glass-border)',
        boxShadow: 'var(--shadow-md)',
        overflow: 'hidden',
        transition: 'box-shadow 250ms cubic-bezier(0.16,1,0.3,1), border-color 250ms',
        '&:hover': {
          borderColor: 'var(--glass-border-strong)',
          boxShadow: theme.palette.mode === 'dark' ? 'var(--shadow-glow-indigo)' : 'var(--shadow-lg)',
        },
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: -30,
          right: -30,
          width: 110,
          height: 110,
          borderRadius: '50%',
          background: gradientMap[gradient],
          opacity: 0.18,
          filter: 'blur(20px)',
        }}
      />
      <Box
        sx={{
          width: 48,
          height: 48,
          borderRadius: '14px',
          display: 'grid',
          placeItems: 'center',
          background: gradientMap[gradient],
          boxShadow: 'var(--shadow-sm)',
          mb: 2,
          color: '#fff',
          fontSize: 22,
        }}
      >
        {icon}
      </Box>
      <Typography variant="h3" sx={{ fontSize: '2rem', lineHeight: 1.1, mb: 0.5 }}>
        <CountUp value={value} format={format} />
        {suffix}
      </Typography>
      <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
        {label}
      </Typography>
    </Box>
  );
};

export default StatCard;
