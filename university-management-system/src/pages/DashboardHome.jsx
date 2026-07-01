// src/pages/DashboardHome.jsx
import { useEffect, useState } from 'react';
import { Box, Typography, Stack, Chip, Avatar, Button } from '@mui/material';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell,
} from 'recharts';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import AssignmentTurnedInRoundedIcon from '@mui/icons-material/AssignmentTurnedInRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import PersonAddRoundedIcon from '@mui/icons-material/PersonAddRounded';
import LibraryAddRoundedIcon from '@mui/icons-material/LibraryAddRounded';
import AssessmentRoundedIcon from '@mui/icons-material/AssessmentRounded';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import GlassCard from '../components/common/GlassCard';
import { CardSkeleton } from '../components/common/LoadingSkeleton';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import api from '../services/api';

const DashboardHome = () => {
  const navigate = useNavigate();
  const [counts, setCounts] = useState(null);
  const [recentStudents, setRecentStudents] = useState([]);
  const [recentCourses, setRecentCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollmentTrend, setEnrollmentTrend] = useState([]);
  const [statusBreakdown, setStatusBreakdown] = useState([]);
  const [error, setError] = useState(null);

  // Colors for charts
  const COLORS = ['#5b5fef', '#22d3ee', '#34d399', '#fbbf24', '#f87171', '#a78bfa'];

  useEffect(() => {
    let mounted = true;

    const loadDashboardData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Load all data in parallel
        const [studentsRes, teachersRes, departmentsRes, coursesRes, enrollmentsRes] = await Promise.all([
          api.get('/Student'),
          api.get('/Teacher'),
          api.get('/Departments'),
          api.get('/Courses'),
          api.get('/Enrollments'),
        ]);

        if (!mounted) return;

        const students = Array.isArray(studentsRes.data) ? studentsRes.data : [];
        const teachers = Array.isArray(teachersRes.data) ? teachersRes.data : [];
        const departments = Array.isArray(departmentsRes.data) ? departmentsRes.data : [];
        const courses = Array.isArray(coursesRes.data) ? coursesRes.data : [];
        const enrollments = Array.isArray(enrollmentsRes.data) ? enrollmentsRes.data : [];

        // Set counts
        setCounts({
          students: students.length,
          teachers: teachers.length,
          departments: departments.length,
          courses: courses.length,
          enrollments: enrollments.length,
        });

        // Recent students (last 5)
        const sortedStudents = [...students].sort((a, b) => {
          const dateA = new Date(a.enrollmentDate || a.EnrollmentDate || 0);
          const dateB = new Date(b.enrollmentDate || b.EnrollmentDate || 0);
          return dateB - dateA;
        });
        setRecentStudents(sortedStudents.slice(0, 5));

        // Recent courses (last 5)
        const sortedCourses = [...courses].sort((a, b) => {
          const idA = a.courseID || a.id || 0;
          const idB = b.courseID || b.id || 0;
          return idB - idA;
        });
        setRecentCourses(sortedCourses.slice(0, 5));

        // Enrollment trend - Last 6 months (real data)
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

        // Status breakdown (real data)
        const statusMap = {};
        enrollments.forEach(e => {
          const status = e.enrollmentStatus || e.EnrollmentStatus || 'Active';
          statusMap[status] = (statusMap[status] || 0) + 1;
        });

        const statusColors = {
          'Active': '#5b5fef',
          'Completed': '#22d3ee',
          'Pending': '#fbbf24',
          'Failed': '#f87171',
          'Dropped': '#f87171',
        };

        const statusData = Object.keys(statusMap).map(key => ({
          name: key,
          value: statusMap[key],
          color: statusColors[key] || '#5b5fef',
        }));
        setStatusBreakdown(statusData);

        toast.success('Dashboard data loaded successfully!');

      } catch (error) {
        console.error('Dashboard load error:', error);
        setError(error.message || 'Failed to load dashboard data');
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();

    return () => { mounted = false; };
  }, []);

  // Quick actions
  const quickActions = [
    { label: 'Add Student', icon: <PersonAddRoundedIcon />, to: '/dashboard/students' },
    { label: 'Add Course', icon: <LibraryAddRoundedIcon />, to: '/dashboard/courses' },
    { label: 'New Enrollment', icon: <AddRoundedIcon />, to: '/dashboard/enrollments' },
    { label: 'View Reports', icon: <AssessmentRoundedIcon />, to: '/dashboard/reports' },
  ];

  // Helper function to get student name
  const getStudentName = (student) => {
    const first = student.firstName || student.FirstName || '';
    const last = student.lastName || student.LastName || '';
    return `${first} ${last}`.trim() || 'Unknown';
  };

  // Helper function to get student status
  const getStudentStatus = (student) => {
    return student.studentStatus || student.StudentStatus || 'Active';
  };

  // Helper function to get student email
  const getStudentEmail = (student) => {
    return student.email || student.Email || '';
  };

  // Helper function to get course name
  const getCourseName = (course) => {
    return course.courseName || course.CourseName || 'Unknown';
  };

  // Helper function to get course code
  const getCourseCode = (course) => {
    return course.courseCode || course.CourseCode || '';
  };

  // Helper function to get course semester
  const getCourseSemester = (course) => {
    return course.semester || course.Semester || '';
  };

  // Helper function to get student ID
  const getStudentId = (student) => {
    return student.studentID || student.id;
  };

  // Helper function to get course ID
  const getCourseId = (course) => {
    return course.courseID || course.id;
  };

  if (error) {
    return (
      <Box>
        <PageHeader
          title="Welcome back"
          subtitle="Here's what's happening across your university today."
        />
        <GlassCard hover={false} sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" sx={{ color: 'var(--danger)', mb: 2 }}>
            ⚠️ Failed to load dashboard data
          </Typography>
          <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 2 }}>
            {error}
          </Typography>
          <Button variant="contained" onClick={() => window.location.reload()}>
            Retry
          </Button>
        </GlassCard>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Welcome back"
        subtitle="Here's what's happening across your university today."
      />

      {loading ? (
        <CardSkeleton count={5} />
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2,1fr)', sm: 'repeat(3,1fr)', lg: 'repeat(5,1fr)' }, gap: 2.5, mb: 4 }}>
          <StatCard icon={<GroupsRoundedIcon />} label="Total Students" value={counts?.students || 0} gradient="primary" delay={0} />
          <StatCard icon={<PersonRoundedIcon />} label="Total Teachers" value={counts?.teachers || 0} gradient="cyan" delay={0.05} />
          <StatCard icon={<AccountBalanceRoundedIcon />} label="Departments" value={counts?.departments || 0} gradient="success" delay={0.1} />
          <StatCard icon={<MenuBookRoundedIcon />} label="Total Courses" value={counts?.courses || 0} gradient="warn" delay={0.15} />
          <StatCard icon={<AssignmentTurnedInRoundedIcon />} label="Enrollments" value={counts?.enrollments || 0} gradient="danger" delay={0.2} />
        </Box>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, gap: 3, mb: 3 }}>
        <GlassCard hover={false} sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 0.5 }}>Enrollment trend</Typography>
          <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 2 }}>Last 6 months</Typography>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={enrollmentTrend.length > 0 ? enrollmentTrend : [
              { month: 'Jan', enrollments: 0 }, { month: 'Feb', enrollments: 0 },
              { month: 'Mar', enrollments: 0 }, { month: 'Apr', enrollments: 0 },
              { month: 'May', enrollments: 0 }, { month: 'Jun', enrollments: 0 },
            ]}>
              <defs>
                <linearGradient id="enrollGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5b5fef" stopOpacity={0.5} />
                  <stop offset="100%" stopColor="#5b5fef" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" vertical={false} />
              <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: 'var(--navy-900)', border: '1px solid var(--glass-border)', borderRadius: 12 }}
                labelStyle={{ color: 'var(--text-primary)' }}
              />
              <Area type="monotone" dataKey="enrollments" stroke="#5b5fef" strokeWidth={2.5} fill="url(#enrollGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard hover={false} sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 0.5 }}>Enrollment status</Typography>
          <Typography variant="body2" sx={{ color: 'var(--text-secondary)', mb: 2 }}>Current term breakdown</Typography>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie 
                data={statusBreakdown.length > 0 ? statusBreakdown : [
                  { name: 'No Data', value: 1, color: '#5b5fef' }
                ]} 
                dataKey="value" 
                innerRadius={55} 
                outerRadius={80} 
                paddingAngle={4}
              >
                {(statusBreakdown.length > 0 ? statusBreakdown : [
                  { name: 'No Data', value: 1, color: '#5b5fef' }
                ]).map((entry) => (
                  <Cell key={entry.name} fill={entry.color || '#5b5fef'} stroke="none" />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--navy-900)', border: '1px solid var(--glass-border)', borderRadius: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <Stack spacing={1} sx={{ mt: 1 }}>
            {(statusBreakdown.length > 0 ? statusBreakdown : [
              { name: 'No Data', value: 1, color: '#5b5fef' }
            ]).map((s) => (
              <Stack key={s.name} direction="row" alignItems="center" spacing={1}>
                <Box sx={{ width: 9, height: 9, borderRadius: '50%', background: s.color }} />
                <Typography variant="body2" sx={{ color: 'var(--text-secondary)', flex: 1 }}>{s.name}</Typography>
                <Typography variant="body2" className="data-mono" sx={{ fontWeight: 600 }}>
                  {s.value}{s.value > 1 ? '' : ''}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </GlassCard>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr 1fr' }, gap: 3 }}>
        {/* Latest Students */}
        <GlassCard hover={false} sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Latest students</Typography>
          <Stack spacing={1.8}>
            {recentStudents.length === 0 && (
              <Typography variant="body2" sx={{ color: 'var(--text-muted)' }}>No students yet.</Typography>
            )}
            {recentStudents.map((s) => {
              const id = getStudentId(s);
              const name = getStudentName(s);
              const email = getStudentEmail(s);
              const status = getStudentStatus(s);
              const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';
              
              return (
                <Stack key={id} direction="row" alignItems="center" spacing={1.5}>
                  <Avatar sx={{ width: 34, height: 34, background: 'var(--grad-primary)', fontSize: '0.8rem' }}>
                    {initials}
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>{name}</Typography>
                    <Typography variant="caption" noWrap sx={{ color: 'var(--text-muted)' }}>{email}</Typography>
                  </Box>
                  <Chip 
                    size="small" 
                    label={status} 
                    sx={{ 
                      background: status === 'Active' ? 'rgba(52,211,153,0.2)' : 'var(--glass-bg-light)',
                      color: status === 'Active' ? '#34d399' : 'var(--text-muted)',
                      fontSize: '0.68rem' 
                    }} 
                  />
                </Stack>
              );
            })}
          </Stack>
        </GlassCard>

        {/* Latest Courses */}
        <GlassCard hover={false} sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Latest courses</Typography>
          <Stack spacing={1.8}>
            {recentCourses.length === 0 && (
              <Typography variant="body2" sx={{ color: 'var(--text-muted)' }}>No courses yet.</Typography>
            )}
            {recentCourses.map((c) => {
              const id = getCourseId(c);
              const name = getCourseName(c);
              const code = getCourseCode(c);
              const semester = getCourseSemester(c);
              
              return (
                <Stack key={id} direction="row" alignItems="center" spacing={1.5}>
                  <Box sx={{ width: 34, height: 34, borderRadius: '10px', display: 'grid', placeItems: 'center', background: 'var(--grad-cyan)' }}>
                    <MenuBookRoundedIcon sx={{ fontSize: 16, color: '#fff' }} />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>{name}</Typography>
                    <Typography variant="caption" noWrap className="data-mono" sx={{ color: 'var(--text-muted)' }}>{code}</Typography>
                  </Box>
                  <Typography variant="caption" sx={{ color: 'var(--text-muted)' }}>{semester}</Typography>
                </Stack>
              );
            })}
          </Stack>
        </GlassCard>

        {/* Quick Actions */}
        <GlassCard hover={false} sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Quick actions</Typography>
          <Stack spacing={1.2}>
            {quickActions.map((a) => (
              <Button
                key={a.label}
                onClick={() => navigate(a.to)}
                startIcon={a.icon}
                fullWidth
                sx={{
                  justifyContent: 'flex-start',
                  px: 2,
                  py: 1.2,
                  borderRadius: '12px',
                  background: 'var(--glass-bg-light)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--text-primary)',
                  fontWeight: 500,
                  '&:hover': { background: 'var(--glass-bg)', borderColor: 'var(--indigo-400)' },
                }}
              >
                {a.label}
              </Button>
            ))}
          </Stack>
        </GlassCard>
      </Box>
    </Box>
  );
};

export default DashboardHome;