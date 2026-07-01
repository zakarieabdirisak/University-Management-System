// src/pages/ReportsPage.jsx
import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Stack,
  Grid,
  Card,
  CardContent,
  Paper,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  IconButton,
  Tooltip,
  LinearProgress,
  Alert,
} from '@mui/material';

// Icons - Si sax ah loo soo dejiyay (individual imports)
import DownloadIcon from '@mui/icons-material/Download';
import RefreshIcon from '@mui/icons-material/Refresh';
import PeopleIcon from '@mui/icons-material/People';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import AssignmentIcon from '@mui/icons-material/Assignment';
import SchoolIcon from '@mui/icons-material/School';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import PieChartIcon from '@mui/icons-material/PieChart';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import DescriptionIcon from '@mui/icons-material/Description';
import PersonIcon from '@mui/icons-material/Person';
import FilterListIcon from '@mui/icons-material/FilterList';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  ComposedChart,
  Line,
} from 'recharts';

import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import PageHeader from '../components/common/PageHeader';
import GlassCard from '../components/common/GlassCard';
import api from '../services/api';

// Stat Card Component
const StatCard = ({ icon, label, value, color, delay = 0, subtitle = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4 }}
    style={{ height: '100%' }}
  >
    <Card
      sx={{
        background: 'var(--glass-bg-light)',
        border: '1px solid var(--glass-border)',
        borderRadius: 'var(--radius-lg)',
        p: 4,
        position: 'relative',
        overflow: 'hidden',
        height: '100%',
        minHeight: 150,
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 4,
          background: color,
        },
        '&:hover': {
          transform: 'translateY(-6px)',
          transition: 'transform 0.3s ease',
          boxShadow: '0 12px 48px rgba(91,95,239,0.3)',
        },
      }}
    >
      <CardContent sx={{ p: 0 }}>
        <Stack direction="row" alignItems="center" spacing={3}>
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: '16px',
              display: 'grid',
              placeItems: 'center',
              background: `${color}20`,
              color: color,
            }}
          >
            {icon}
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography variant="caption" sx={{ color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, fontSize: '0.85rem' }}>
              {label}
            </Typography>
            <Typography variant="h2" sx={{ fontWeight: 700, fontFamily: 'monospace', lineHeight: 1.1, fontSize: '3rem' }}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="body2" sx={{ color: 'var(--text-muted)', fontSize: '0.9rem', mt: 0.5 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  </motion.div>
);

// Custom Tooltip for charts
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <Paper
        sx={{
          p: 2.5,
          background: 'rgba(11,19,48,0.95)',
          border: '1px solid var(--glass-border)',
          borderRadius: '12px',
          minWidth: 180,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600, color: 'var(--text-primary)' }}>
          {label}
        </Typography>
        {payload.map((p, index) => (
          <Typography key={index} variant="body1" sx={{ color: p.color, mt: 0.5 }}>
            {p.name}: <strong>{p.value}</strong>
          </Typography>
        ))}
      </Paper>
    );
  }
  return null;
};

const ReportsPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalCourses: 0,
    totalEnrollments: 0,
    activeEnrollments: 0,
    completedEnrollments: 0,
    totalDepartments: 0,
  });
  const [departmentStats, setDepartmentStats] = useState([]);
  const [enrollmentTrend, setEnrollmentTrend] = useState([]);
  const [statusBreakdown, setStatusBreakdown] = useState([]);

  // Colors for charts
  const COLORS = ['#5b5fef', '#22d3ee', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#fb923c', '#60a5fa'];

  // Load all data
  const loadAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [studentsRes, teachersRes, coursesRes, enrollmentsRes, deptsRes] = await Promise.all([
        api.get('/Student'),
        api.get('/Teacher'),
        api.get('/Courses'),
        api.get('/Enrollments'),
        api.get('/Departments'),
      ]);

      const students = Array.isArray(studentsRes.data) ? studentsRes.data : [];
      const teachers = Array.isArray(teachersRes.data) ? teachersRes.data : [];
      const courses = Array.isArray(coursesRes.data) ? coursesRes.data : [];
      const enrollments = Array.isArray(enrollmentsRes.data) ? enrollmentsRes.data : [];
      const depts = Array.isArray(deptsRes.data) ? deptsRes.data : [];

      setLastUpdated(new Date().toLocaleString());

      const activeEnrollments = enrollments.filter(e => 
        (e.enrollmentStatus || e.EnrollmentStatus || '') === 'Active'
      ).length;

      const completedEnrollments = enrollments.filter(e => 
        (e.enrollmentStatus || e.EnrollmentStatus || '') === 'Completed'
      ).length;

      setStats({
        totalStudents: students.length,
        totalTeachers: teachers.length,
        totalCourses: courses.length,
        totalEnrollments: enrollments.length,
        activeEnrollments,
        completedEnrollments,
        totalDepartments: depts.length,
      });

      // Department statistics
      const deptStats = depts.map(dept => {
        const deptId = dept.departmentID || dept.id;
        const deptStudents = students.filter(s => (s.departmentID || s.DepartmentID) === deptId);
        const deptTeachers = teachers.filter(t => (t.departmentID || t.DepartmentID) === deptId);
        const deptCourses = courses.filter(c => (c.departmentID || c.DepartmentID) === deptId);
        const deptEnrollments = enrollments.filter(e => {
          const course = courses.find(c => (c.courseID || c.id) === (e.courseID || e.CourseID));
          return course && (course.departmentID || course.DepartmentID) === deptId;
        });

        return {
          name: dept.departmentName || dept.DepartmentName || 'Unknown',
          students: deptStudents.length,
          teachers: deptTeachers.length,
          courses: deptCourses.length,
          enrollments: deptEnrollments.length,
        };
      });

      setDepartmentStats(deptStats);

      // Enrollment trend (last 6 months)
      const trendData = [];
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const now = new Date();
      
      for (let i = 5; i >= 0; i--) {
        const month = (now.getMonth() - i + 12) % 12;
        const year = now.getFullYear() - (now.getMonth() - i < 0 ? 1 : 0);
        const monthName = monthNames[month];
        
        const count = enrollments.filter(e => {
          const date = new Date(e.enrollmentDate || e.EnrollmentDate);
          return date.getMonth() === month && date.getFullYear() === year;
        }).length;
        
        trendData.push({
          month: monthName,
          enrollments: count,
        });
      }
      setEnrollmentTrend(trendData);

      // Status breakdown
      const statusMap = {};
      enrollments.forEach(e => {
        const status = e.enrollmentStatus || e.EnrollmentStatus || 'Active';
        statusMap[status] = (statusMap[status] || 0) + 1;
      });

      setStatusBreakdown(Object.keys(statusMap).map(key => ({
        name: key,
        value: statusMap[key],
      })));

      toast.success('Reports loaded successfully!');

    } catch (error) {
      console.error('Load error:', error);
      setError(error.message || 'Failed to load data');
      toast.error('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const getStatusColor = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'active') return '#34d399';
    if (s === 'completed') return '#22d3ee';
    if (s === 'pending') return '#fbbf24';
    if (s === 'failed') return '#f87171';
    return '#5b5fef';
  };

  const exportCSV = (data, filename) => {
    if (!data || data.length === 0) {
      toast.warning('No data to export');
      return;
    }

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(h => {
        const val = row[h] || '';
        return typeof val === 'string' && val.includes(',') ? `"${val}"` : val;
      }).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success(`${filename} exported successfully`);
  };

  if (error) {
    return (
      <Box sx={{ width: '100%' }}>
        <PageHeader title="Reports" subtitle="Statistics, filters, and exportable reports" />
        <GlassCard hover={false} sx={{ p: 6, textAlign: 'center' }}>
          <Alert severity="error" sx={{ mb: 3, fontSize: '1.1rem', p: 2 }}>
            {error}
          </Alert>
          <Button variant="contained" onClick={loadAllData} startIcon={<RefreshIcon />} size="large">
            Try Again
          </Button>
        </GlassCard>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%' }}>
      <PageHeader
        title="Reports Dashboard"
        subtitle="Statistics, analytics, and exportable reports"
        action={
          <Button
            variant="contained"
            startIcon={<RefreshIcon />}
            onClick={loadAllData}
            disabled={loading}
            sx={{
              background: 'linear-gradient(135deg, #5b5fef, #8b5cf6)',
              boxShadow: '0 8px 32px rgba(91,95,239,0.35)',
              px: 4,
              py: 1.5,
              fontSize: '1rem',
              '&:hover': {
                boxShadow: '0 8px 32px rgba(91,95,239,0.5)',
                transform: 'translateY(-2px)',
              },
            }}
          >
            <RefreshIcon sx={{ mr: 1 }} /> Refresh Data
          </Button>
        }
      />

      {loading ? (
        <Box sx={{ py: 12 }}>
          <LinearProgress sx={{ background: 'var(--glass-bg-light)', height: 8, '& .MuiLinearProgress-bar': { background: 'var(--grad-primary)' } }} />
          <Typography variant="h6" sx={{ textAlign: 'center', mt: 3, color: 'var(--text-muted)' }}>
            Loading report data...
          </Typography>
        </Box>
      ) : (
        <Box sx={{ width: '100%' }}>
          <Typography variant="body1" sx={{ color: 'var(--text-muted)', display: 'block', mb: 3, fontSize: '1rem' }}>
            🕐 Last updated: {lastUpdated}
          </Typography>

          {/* Overview Stats */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={6} sm={4} md={2.4}>
              <StatCard
                icon={<PeopleIcon sx={{ fontSize: 32 }} />}
                label="Students"
                value={stats.totalStudents}
                color="#5b5fef"
                delay={0}
              />
            </Grid>
            <Grid item xs={6} sm={4} md={2.4}>
              <StatCard
                icon={<SchoolIcon sx={{ fontSize: 32 }} />}
                label="Teachers"
                value={stats.totalTeachers}
                color="#22d3ee"
                delay={0.05}
              />
            </Grid>
            <Grid item xs={6} sm={4} md={2.4}>
              <StatCard
                icon={<MenuBookIcon sx={{ fontSize: 32 }} />}
                label="Courses"
                value={stats.totalCourses}
                color="#fbbf24"
                delay={0.1}
              />
            </Grid>
            <Grid item xs={6} sm={4} md={2.4}>
              <StatCard
                icon={<AssignmentIcon sx={{ fontSize: 32 }} />}
                label="Enrollments"
                value={stats.totalEnrollments}
                color="#f87171"
                delay={0.15}
              />
            </Grid>
            <Grid item xs={6} sm={4} md={2.4}>
              <StatCard
                icon={<AccountBalanceIcon sx={{ fontSize: 32 }} />}
                label="Departments"
                value={stats.totalDepartments}
                color="#a78bfa"
                delay={0.2}
              />
            </Grid>
          </Grid>

          {/* Enrollment Status */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={6} sm={4} md={4}>
              <StatCard
                icon={<TrendingUpIcon sx={{ fontSize: 28 }} />}
                label="Active"
                value={stats.activeEnrollments}
                color="#34d399"
                delay={0}
                subtitle={`${stats.totalEnrollments > 0 ? Math.round((stats.activeEnrollments / stats.totalEnrollments) * 100) : 0}% of total`}
              />
            </Grid>
            <Grid item xs={6} sm={4} md={4}>
              <StatCard
                icon={<TrendingUpIcon sx={{ fontSize: 28 }} />}
                label="Completed"
                value={stats.completedEnrollments}
                color="#22d3ee"
                delay={0.05}
                subtitle={`${stats.totalEnrollments > 0 ? Math.round((stats.completedEnrollments / stats.totalEnrollments) * 100) : 0}% of total`}
              />
            </Grid>
            <Grid item xs={6} sm={4} md={4}>
              <StatCard
                icon={<TrendingDownIcon sx={{ fontSize: 28 }} />}
                label="Other"
                value={stats.totalEnrollments - stats.activeEnrollments - stats.completedEnrollments}
                color="#fbbf24"
                delay={0.1}
                subtitle={`${stats.totalEnrollments > 0 ? Math.round(((stats.totalEnrollments - stats.activeEnrollments - stats.completedEnrollments) / stats.totalEnrollments) * 100) : 0}% of total`}
              />
            </Grid>
          </Grid>

          {/* Charts */}
          <Grid container spacing={3}>
            {/* Enrollment Trend */}
            <Grid item xs={12} md={8}>
              <GlassCard hover={false} sx={{ p: 3, height: '100%' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 600 }}>📈 Enrollment Trend</Typography>
                    <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
                      Last 6 months
                    </Typography>
                  </Box>
                </Stack>
                <ResponsiveContainer width="100%" height={320}>
                  <AreaChart data={enrollmentTrend}>
                    <defs>
                      <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#5b5fef" stopOpacity={0.5} />
                        <stop offset="100%" stopColor="#5b5fef" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" vertical={false} />
                    <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={14} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--text-muted)" fontSize={14} tickLine={false} axisLine={false} />
                    <RechartsTooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="enrollments"
                      stroke="#5b5fef"
                      strokeWidth={3}
                      fill="url(#trendGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </GlassCard>
            </Grid>

            {/* Status Breakdown */}
            <Grid item xs={12} md={4}>
              <GlassCard hover={false} sx={{ p: 3, height: '100%' }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 600 }}>📊 Status</Typography>
                    <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
                      Distribution
                    </Typography>
                  </Box>
                  <PieChartIcon sx={{ color: 'var(--text-muted)', fontSize: 32 }} />
                </Stack>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={statusBreakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={3}
                    >
                      {statusBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={getStatusColor(entry.name)} stroke="none" />
                      ))}
                    </Pie>
                    <RechartsTooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <Stack spacing={1.5} sx={{ mt: 2 }}>
                  {statusBreakdown.map((s) => (
                    <Stack key={s.name} direction="row" alignItems="center" spacing={1.5}>
                      <Box sx={{ width: 14, height: 14, borderRadius: '50%', background: getStatusColor(s.name) }} />
                      <Typography variant="body1" sx={{ color: 'var(--text-secondary)', flex: 1, fontSize: '1rem' }}>
                        {s.name}
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {s.value}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </GlassCard>
            </Grid>

            {/* Department Statistics */}
            <Grid item xs={12}>
              <GlassCard hover={false} sx={{ p: 3 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Box>
                    <Typography variant="h5" sx={{ fontWeight: 600 }}>🏛️ Department Statistics</Typography>
                    <Typography variant="body2" sx={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
                      Students, teachers, courses, enrollments by department
                    </Typography>
                  </Box>
                  <IconButton size="large" onClick={() => exportCSV(departmentStats, 'Department_Stats')}>
                    <DownloadIcon />
                  </IconButton>
                </Stack>
                <ResponsiveContainer width="100%" height={360}>
                  <ComposedChart data={departmentStats}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" vertical={false} />
                    <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={13} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--text-muted)" fontSize={13} tickLine={false} axisLine={false} />
                    <RechartsTooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 13 }} />
                    <Bar dataKey="students" fill="#5b5fef" radius={[4, 4, 0, 0]} name="Students" />
                    <Bar dataKey="teachers" fill="#22d3ee" radius={[4, 4, 0, 0]} name="Teachers" />
                    <Bar dataKey="courses" fill="#fbbf24" radius={[4, 4, 0, 0]} name="Courses" />
                    <Line type="monotone" dataKey="enrollments" stroke="#f87171" strokeWidth={3} name="Enrollments" />
                  </ComposedChart>
                </ResponsiveContainer>
              </GlassCard>
            </Grid>
          </Grid>

          
        </Box>
      )}
    </Box>
  );
};

export default ReportsPage;