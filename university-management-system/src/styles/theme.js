import { createTheme, alpha } from '@mui/material/styles';

const tokens = (mode) => ({
  void: mode === 'dark' ? '#05070f' : '#f4f6fb',
  navy900: mode === 'dark' ? '#0b1330' : '#f7f8fc',
  navy800: mode === 'dark' ? '#111b42' : '#eef0f9',
  navy700: mode === 'dark' ? '#182454' : '#e3e6f5',
  indigo: '#5b5fef',
  indigo400: '#7c80f5',
  violet: '#a855f7',
  cyan: '#22d3ee',
  textPrimary: mode === 'dark' ? '#f3f5fc' : '#0b1330',
  textSecondary: mode === 'dark' ? '#aab2d6' : '#475080',
  glassBorder: mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(17,27,66,0.08)',
  glassBg: mode === 'dark' ? 'rgba(17,27,66,0.55)' : 'rgba(255,255,255,0.65)',
});

export const buildTheme = (mode = 'dark') => {
  const t = tokens(mode);

  return createTheme({
    palette: {
      mode,
      primary: { main: t.indigo, light: t.indigo400, dark: '#4144c4', contrastText: '#fff' },
      secondary: { main: t.violet, light: '#c084fc', dark: '#8b35d6', contrastText: '#fff' },
      info: { main: t.cyan },
      success: { main: '#34d399' },
      warning: { main: '#fbbf24' },
      error: { main: '#f87171' },
      background: {
        default: t.void,
        paper: t.navy900,
      },
      text: {
        primary: t.textPrimary,
        secondary: t.textSecondary,
      },
      divider: t.glassBorder,
    },
    shape: { borderRadius: 16 },
    typography: {
      fontFamily: "'Inter', -apple-system, sans-serif",
      h1: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, letterSpacing: '-0.03em' },
      h2: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, letterSpacing: '-0.02em' },
      h3: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, letterSpacing: '-0.02em' },
      h4: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, letterSpacing: '-0.01em' },
      h5: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600 },
      h6: { fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600 },
      button: { fontWeight: 600, textTransform: 'none', letterSpacing: '-0.01em' },
    },
    shadows: [
      'none',
      '0 2px 8px rgba(3,6,18,0.4)',
      '0 4px 12px rgba(3,6,18,0.4)',
      '0 8px 24px rgba(3,6,18,0.5)',
      ...Array(21).fill('0 16px 48px rgba(3,6,18,0.6)'),
    ],
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { scrollbarColor: `${t.glassBorder} transparent` },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backgroundColor: t.glassBg,
            backdropFilter: 'blur(20px)',
            border: `1px solid ${t.glassBorder}`,
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            padding: '10px 22px',
            transition: 'all 250ms cubic-bezier(0.16,1,0.3,1)',
          },
          containedPrimary: {
            backgroundImage: 'linear-gradient(135deg, #5b5fef 0%, #a855f7 100%)',
            boxShadow: '0 8px 24px rgba(91,95,239,0.35)',
            '&:hover': {
              backgroundImage: 'linear-gradient(135deg, #6d70f2 0%, #b768f9 100%)',
              boxShadow: '0 12px 32px rgba(91,95,239,0.5)',
              transform: 'translateY(-2px)',
            },
          },
          outlined: {
            borderColor: t.glassBorder,
            '&:hover': { borderColor: t.indigo, backgroundColor: alpha(t.indigo, 0.08) },
          },
        },
      },
      MuiTextField: {
        defaultProps: { variant: 'outlined' },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            backgroundColor: mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(17,27,66,0.02)',
            '& fieldset': { borderColor: t.glassBorder },
            '&:hover fieldset': { borderColor: alpha(t.indigo, 0.5) },
            '&.Mui-focused fieldset': { borderColor: t.indigo, borderWidth: 1.5 },
          },
        },
      },
      MuiChip: {
        styleOverrides: { root: { fontWeight: 600, borderRadius: 8 } },
      },
      MuiTableCell: {
        styleOverrides: {
          root: { borderColor: t.glassBorder },
          head: {
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 600,
            fontSize: '0.78rem',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            color: t.textSecondary,
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: { backgroundColor: t.navy900, backgroundImage: 'none', borderRight: `1px solid ${t.glassBorder}` },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: { backgroundColor: t.navy900, backdropFilter: 'blur(24px)', borderRadius: 24, border: `1px solid ${t.glassBorder}` },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: { backgroundColor: t.navy800, fontSize: '0.75rem', borderRadius: 8, border: `1px solid ${t.glassBorder}` },
        },
      },
    },
  });
};
