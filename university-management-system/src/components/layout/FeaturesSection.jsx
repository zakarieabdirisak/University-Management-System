import { Box, Container, Typography, Chip, Stack } from '@mui/material';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded';
import AssignmentTurnedInRoundedIcon from '@mui/icons-material/AssignmentTurnedInRounded';
import GlassCard from '../common/GlassCard';

const features = [
  {
    icon: <GroupsRoundedIcon />,
    title: 'Student Management',
    desc: 'Full academic profiles, enrollment history, and status tracking — searchable in milliseconds.',
    grad: 'var(--grad-primary)',
  },
  {
    icon: <SchoolRoundedIcon />,
    title: 'Teacher Management',
    desc: 'Faculty records by department and rank, with hire dates and contact details kept current.',
    grad: 'var(--grad-cyan)',
  },
  {
    icon: <MenuBookRoundedIcon />,
    title: 'Course Management',
    desc: 'Assign instructors, set tuition, and manage semester offerings from one organized view.',
    grad: 'var(--grad-success)',
  },
  {
    icon: <AssignmentTurnedInRoundedIcon />,
    title: 'Enrollment Management',
    desc: 'Track every student-course pairing with live status — enrolled, completed, or dropped.',
    grad: 'var(--grad-warn)',
  },
  {
    icon: <AccountBalanceRoundedIcon />,
    title: 'Department Management',
    desc: 'Organize the institution by department, with codes, contacts, and linked staff.',
    grad: 'var(--grad-danger)',
  },
];

const FeaturesSection = () => (
  <Box id="features" sx={{ position: 'relative', py: { xs: 10, md: 14 } }}>
    <Container maxWidth="lg">
      <Stack alignItems="center" textAlign="center" spacing={2} sx={{ mb: 7 }}>
        <Chip
          label="Everything in one place"
          sx={{ background: 'var(--glass-bg-light)', border: '1px solid var(--glass-border)', color: 'var(--violet-400)', fontWeight: 600 }}
        />
        <Typography variant="h2" sx={{ fontSize: { xs: '2rem', md: '2.6rem' }, maxWidth: 620 }}>
          Five modules. One{' '}
          <Box component="span" className="gradient-text">
            connected system
          </Box>
        </Typography>
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
          gap: 3,
        }}
      >
        {features.map((f, i) => (
          <GlassCard key={f.title} hover delay={i * 0.07} sx={{ p: 3.5 }}>
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: '15px',
                display: 'grid',
                placeItems: 'center',
                background: f.grad,
                color: '#fff',
                fontSize: 24,
                mb: 2.5,
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              {f.icon}
            </Box>
            <Typography variant="h6" sx={{ mb: 1 }}>
              {f.title}
            </Typography>
            <Typography variant="body2" sx={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {f.desc}
            </Typography>
          </GlassCard>
        ))}
      </Box>
    </Container>
  </Box>
);

export default FeaturesSection;
