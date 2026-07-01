import { Box, Container, Typography } from '@mui/material';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import AssignmentTurnedInRoundedIcon from '@mui/icons-material/AssignmentTurnedInRounded';
import StatCard from '../common/StatCard';

const stats = [
  { icon: <GroupsRoundedIcon />, label: 'Students enrolled', value: 4218, gradient: 'primary' },
  { icon: <SchoolRoundedIcon />, label: 'Faculty members', value: 312, gradient: 'cyan' },
  { icon: <AccountBalanceRoundedIcon />, label: 'Departments', value: 18, gradient: 'success' },
  { icon: <MenuBookRoundedIcon />, label: 'Active courses', value: 256, gradient: 'warn' },
  { icon: <AssignmentTurnedInRoundedIcon />, label: 'Enrollments this term', value: 6094, gradient: 'danger' },
];

const StatsSection = () => (
  <Box sx={{ position: 'relative', py: { xs: 8, md: 10 } }}>
    <Container maxWidth="lg">
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(3, 1fr)', md: 'repeat(5, 1fr)' },
          gap: 2.5,
        }}
      >
        {stats.map((s, i) => (
          <StatCard key={s.label} {...s} delay={i * 0.08} />
        ))}
      </Box>
    </Container>
  </Box>
);

export default StatsSection;
