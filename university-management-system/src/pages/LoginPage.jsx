import { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  InputAdornment,
  IconButton,
  FormControlLabel,
  Checkbox,
  Stack,
  Alert,
  Fade,
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import AuroraBackground from '../components/common/AuroraBackground';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const next = {};
    if (!form.username.trim()) next.username = 'Username is required';
    if (!form.password) next.password = 'Password is required';
    else if (form.password.length < 4) next.password = 'Password must be at least 4 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;
    setStatus("loading");
    try {
        await login(form);
        setStatus("success");
        setTimeout(() => {
            navigate("/dashboard");
        }, 500);
    } catch (err) {
        setStatus("error");
        setServerError(err.message || "Username or Password is incorrect.");
    }
};

  return (
    <Box sx={{ position: 'relative', minHeight: '100vh', display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
      <AuroraBackground />

      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1, py: 6 }}>
        <Box
          component={motion.div}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          sx={{
            background: 'var(--glass-bg)',
            backdropFilter: 'var(--glass-blur)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-lg)',
            p: { xs: 4, sm: 5.5 },
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: -60,
              left: -60,
              width: 200,
              height: 200,
              borderRadius: '50%',
              background: 'var(--grad-primary)',
              opacity: 0.15,
              filter: 'blur(40px)',
            }}
          />

          <Stack alignItems="center" spacing={1.5} sx={{ mb: 4, position: 'relative' }}>
            <Box
              component={motion.div}
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              sx={{
                width: 60,
                height: 60,
                borderRadius: '18px',
                display: 'grid',
                placeItems: 'center',
                background: 'var(--grad-primary)',
                boxShadow: 'var(--shadow-glow-indigo)',
              }}
            >
              <SchoolRoundedIcon sx={{ color: '#fff', fontSize: 30 }} />
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              Welcome back
            </Typography>
            <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
              Sign in to access the management console
            </Typography>
          </Stack>

          <AnimatePresence>
            {serverError && (
              <Box
                component={motion.div}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                sx={{ mb: 2 }}
              >
                <Alert severity="error" sx={{ borderRadius: 2 }}>
                  {serverError}
                </Alert>
              </Box>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {status === 'success' ? (
              <Box
                key="success"
                component={motion.div}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                sx={{ textAlign: 'center', py: 4 }}
              >
                <Box
                  component={motion.div}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                >
                  <CheckCircleRoundedIcon sx={{ fontSize: 64, color: 'var(--success)' }} />
                </Box>
                <Typography variant="h6" sx={{ mt: 2 }}>
                  Signed in successfully
                </Typography>
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                  Redirecting to your dashboard…
                </Typography>
              </Box>
            ) : (
              <Box component="form" key="form" onSubmit={handleSubmit} noValidate>
                <Stack spacing={2.5}>
                  <TextField
                    label="Username"
                    fullWidth
                    value={form.username}
                    onChange={handleChange('username')}
                    error={Boolean(errors.username)}
                    helperText={errors.username}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonRoundedIcon sx={{ color: 'var(--text-muted)', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <TextField
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    fullWidth
                    value={form.password}
                    onChange={handleChange('password')}
                    error={Boolean(errors.password)}
                    helperText={errors.password}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockRoundedIcon sx={{ color: 'var(--text-muted)', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowPassword((s) => !s)} edge="end" size="small">
                            {showPassword ? (
                              <VisibilityOffRoundedIcon sx={{ fontSize: 19 }} />
                            ) : (
                              <VisibilityRoundedIcon sx={{ fontSize: 19 }} />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />

                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                        />
                      }
                      label={<Typography variant="body2">Remember me</Typography>}
                    />
                    <Typography
                      variant="body2"
                      sx={{ color: 'var(--indigo-400)', cursor: 'pointer', fontWeight: 600, '&:hover': { textDecoration: 'underline' } }}
                    >
                      Forgot password?
                    </Typography>
                  </Stack>

                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    size="large"
                    disabled={status === 'loading'}
                    sx={{ py: 1.4, fontSize: '1rem', mt: 1 }}
                  >
                    {status === 'loading' ? (
                      <Box
                        component={motion.div}
                        animate={{ rotate: 360 }}
                        transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                        sx={{
                          width: 22,
                          height: 22,
                          borderRadius: '50%',
                          border: '2.5px solid rgba(255,255,255,0.35)',
                          borderTopColor: '#fff',
                        }}
                      />
                    ) : (
                      'Sign in'
                    )}
                  </Button>
                </Stack>
              </Box>
            )}
          </AnimatePresence>
        </Box>

        <Typography
          variant="body2"
          component={RouterLink}
          to="/"
          sx={{
            display: 'block',
            textAlign: 'center',
            mt: 3,
            color: 'var(--text-muted)',
            textDecoration: 'none',
            '&:hover': { color: 'var(--text-primary)' },
          }}
        >
          ← Back to home
        </Typography>
      </Container>
    </Box>
  );
};

export default LoginPage;
