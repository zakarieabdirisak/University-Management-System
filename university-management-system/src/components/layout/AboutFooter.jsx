import { Box, Container, Typography, Stack, Chip, IconButton, Divider } from '@mui/material';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import EmailRoundedIcon from '@mui/icons-material/EmailRounded';
import GlassCard from '../common/GlassCard';

export const AboutSection = () => (
  <Box id="about" sx={{ position: 'relative', py: { xs: 8, md: 12 } }}>
    <Container maxWidth="md">
      <GlassCard hover={false} sx={{ p: { xs: 4, md: 6 }, textAlign: 'center' }}>
        <Chip
          label="About the platform"
          sx={{ background: 'var(--glass-bg-light)', border: '1px solid var(--glass-border)', color: 'var(--cyan-400)', fontWeight: 600, mb: 2.5 }}
        />
        <Typography variant="h3" sx={{ fontSize: { xs: '1.7rem', md: '2.1rem' }, mb: 2 }}>
          Built for real academic operations
        </Typography>
        <Typography variant="body1" sx={{ color: 'var(--text-secondary)', maxWidth: 620, mx: 'auto', lineHeight: 1.7 }}>
          Aurora is a full-stack university console: a React interface backed by an ASP.NET
          Core Web API and SQL Server, designed to handle real student records, faculty
          rosters, and enrollment data with validated, production-grade workflows.
        </Typography>
        <Stack direction="row" spacing={1.5} justifyContent="center" sx={{ mt: 4, flexWrap: 'wrap', rowGap: 1.5 }}>
          {['React.js', 'ASP.NET Core API', 'SQL Server', 'Material UI', 'Framer Motion'].map((tech) => (
            <Chip
              key={tech}
              label={tech}
              variant="outlined"
              sx={{ borderColor: 'var(--glass-border-strong)', color: 'var(--text-secondary)' }}
            />
          ))}
        </Stack>
      </GlassCard>
    </Container>
  </Box>
);

export const Footer = () => (
  <Box id="contact" component="footer" sx={{ position: 'relative', borderTop: '1px solid var(--glass-border)', mt: 6, py: 6 }}>
    <Container maxWidth="lg">
      <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={4}>
        <Box sx={{ maxWidth: 320 }}>
          <Stack direction="row" alignItems="center" spacing={1.2} sx={{ mb: 1.5 }}>
            <Box sx={{ width: 32, height: 32, borderRadius: '9px', display: 'grid', placeItems: 'center', background: 'var(--grad-primary)' }}>
              <SchoolRoundedIcon sx={{ color: '#fff', fontSize: 17 }} />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Aurora University
            </Typography>
          </Stack>
          <Typography variant="body2" sx={{ color: 'var(--text-muted)' }}>
            A premium management console for the modern campus.
          </Typography>
        </Box>

        <Stack direction="row" spacing={6} flexWrap="wrap" rowGap={3}>
          <Box>
            <Typography variant="overline" sx={{ color: 'var(--text-muted)', fontWeight: 700 }}>
              Product
            </Typography>
            <Stack spacing={1} sx={{ mt: 1 }}>
              {['Dashboard', 'Students', 'Courses', 'Reports'].map((l) => (
                <Typography key={l} variant="body2" sx={{ color: 'var(--text-secondary)', cursor: 'pointer', '&:hover': { color: 'var(--text-primary)' } }}>
                  {l}
                </Typography>
              ))}
            </Stack>
          </Box>
          <Box>
            <Typography variant="overline" sx={{ color: 'var(--text-muted)', fontWeight: 700 }}>
              Contact
            </Typography>
            <Stack spacing={1.2} sx={{ mt: 1 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <EmailRoundedIcon sx={{ fontSize: 17, color: 'var(--text-muted)' }} />
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)' }}>
                  support@aurora.edu
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1}>
                <IconButton size="small" sx={{ color: 'var(--text-muted)', '&:hover': { color: 'var(--indigo-400)' } }}>
                  <GitHubIcon fontSize="small" />
                </IconButton>
                <IconButton size="small" sx={{ color: 'var(--text-muted)', '&:hover': { color: 'var(--indigo-400)' } }}>
                  <LinkedInIcon fontSize="small" />
                </IconButton>
              </Stack>
            </Stack>
          </Box>
        </Stack>
      </Stack>

      <Divider sx={{ borderColor: 'var(--glass-border)', my: 4 }} />

      <Typography variant="body2" sx={{ color: 'var(--text-muted)', textAlign: 'center' }}>
        © {new Date().getFullYear()} Aurora University Management System. Built with React, ASP.NET Core & SQL Server.
      </Typography>
    </Container>
  </Box>
);
