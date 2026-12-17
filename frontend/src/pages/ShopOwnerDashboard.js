import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  IconButton,
  Menu,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from '@mui/material';
import {
  ArrowForward,
  BarChart,
  ChevronRight,
  Inventory2Outlined,
  MoreVert,
  People,
  PointOfSale,
  ReceiptOutlined,
  ShoppingCart,
  TrendingUp,
  Warning,
  ErrorOutline,
} from '@mui/icons-material';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { analyticsAPI } from '../services/api';
import { formatCurrency, formatDate } from '../utils/helpers';

const buildSparklinePaths = (rawPoints = []) => {
  const pts = rawPoints.length >= 2 ? rawPoints : [0, ...(rawPoints.length ? rawPoints : [0])];
  const width = 76;
  const height = 28;
  const padY = 4;
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const range = max - min;

  const coords = pts.map((val, idx) => {
    const x = 2 + (idx / (pts.length - 1)) * width;
    const norm = range === 0 ? 0.25 : (val - min) / range;
    const y = padY + (1 - norm) * height;
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  });

  const linePath = coords.reduce((acc, [x, y], i) => {
    if (i === 0) return `M${x} ${y}`;
    const [px, py] = coords[i - 1];
    const cx = Number(((px + x) / 2).toFixed(1));
    return `${acc} C${cx} ${py}, ${cx} ${y}, ${x} ${y}`;
  }, '');

  const lastX = coords[coords.length - 1][0];
  const firstX = coords[0][0];
  const areaPath = `${linePath} L${lastX} 35 L${firstX} 35 Z`;
  return { linePath, areaPath };
};

const MiniSparkline = ({ color = '#1472ff', id, points = [] }) => {
  const { linePath, areaPath } = useMemo(() => buildSparklinePaths(points), [points]);
  return (
    <svg width="80" height="36" viewBox="0 0 80 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#spark-${id})`} />
      <path
        d={linePath}
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
};

const StatCard = ({ title, value, icon, gradient, sparkColor, sparkId, sparkPoints, trend, onClick, onRefresh, isDark }) => {
  const [menuEl, setMenuEl] = useState(null);
  const hasTrend = trend !== undefined && trend !== null;
  const trendVal = hasTrend ? Math.abs(trend).toFixed(1).replace('.0', '') : null;
  const isPositive = trend > 0;
  const isZero = trend === 0;

  return (
    <Paper
      onClick={onClick}
      sx={{
        p: 2.25,
        borderRadius: '20px',
        cursor: onClick ? 'pointer' : 'default',
        background: isDark ? 'rgba(15, 23, 42, 0.92)' : 'rgba(255, 255, 255, 0.92)',
        border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(255, 255, 255, 0.95)',
        boxShadow: isDark ? '0 10px 28px rgba(0,0,0,0.28)' : '0 10px 28px rgba(15, 35, 80, 0.06)',
        transition: 'transform 0.18s ease, box-shadow 0.18s ease',
        '&:hover': {
          transform: 'translateY(-3px)',
          boxShadow: isDark ? '0 14px 32px rgba(0,0,0,0.35)' : '0 16px 34px rgba(15, 35, 80, 0.1)',
        },
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.25 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: gradient,
              color: '#ffffff',
              boxShadow: `0 6px 16px ${sparkColor}44`,
              flexShrink: 0,
            }}
          >
            {icon}
          </Box>
          <Typography
            sx={{
              fontSize: '0.88rem',
              fontWeight: 600,
              color: isDark ? '#cbd5e1' : '#334155',
            }}
          >
            {title}
          </Typography>
        </Box>
        <IconButton
          size="small"
          sx={{ color: '#94a3b8', p: 0.25 }}
          onClick={(e) => {
            e.stopPropagation();
            setMenuEl(e.currentTarget);
          }}
        >
          <MoreVert fontSize="small" />
        </IconButton>
        <Menu
          anchorEl={menuEl}
          open={Boolean(menuEl)}
          onClose={() => setMenuEl(null)}
          onClick={(e) => e.stopPropagation()}
        >
          {onRefresh && (
            <MenuItem
              onClick={() => {
                setMenuEl(null);
                onRefresh();
              }}
            >
              Refresh Live Data
            </MenuItem>
          )}
          {onClick && (
            <MenuItem
              onClick={() => {
                setMenuEl(null);
                onClick();
              }}
            >
              View Details
            </MenuItem>
          )}
        </Menu>
      </Box>

      <Typography
        sx={{
          fontSize: { xs: '1.6rem', sm: '1.85rem' },
          fontWeight: 800,
          color: isDark ? '#f8fafc' : '#0a1938',
          lineHeight: 1.15,
          mb: 1,
        }}
      >
        {value}
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 1 }}>
        <Typography
          sx={{
            fontSize: '0.78rem',
            fontWeight: 700,
            color: hasTrend ? (isZero ? '#64748b' : isPositive ? '#16a34a' : '#ef193c') : '#64748b',
          }}
        >
          {hasTrend
            ? isZero
              ? '0% change'
              : `${isPositive ? '↑' : '↓'} ${trendVal}% ${isPositive ? 'increase' : 'decrease'}`
            : 'Updated live'}
        </Typography>
        <MiniSparkline color={sparkColor} id={sparkId} points={sparkPoints} />
      </Box>
    </Paper>
  );
};

const POSCounterIllustration = ({ isDark }) => (
  <Box
    sx={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'space-between',
      textAlign: 'center',
      pt: { lg: 1 },
    }}
  >
    <Box sx={{ mb: 1 }}>
      <Typography
        sx={{
          fontFamily: '"Georgia", serif',
          fontStyle: 'italic',
          fontWeight: 700,
          fontSize: '1.35rem',
          color: isDark ? '#f8fafc' : '#0d1b3e',
          lineHeight: 1.2,
        }}
      >
        Smart Billing...
      </Typography>
      <Typography
        sx={{
          fontFamily: '"Georgia", serif',
          fontStyle: 'italic',
          fontWeight: 700,
          fontSize: '1.35rem',
          color: '#ef193c',
          lineHeight: 1.2,
        }}
      >
        Smarter Business...
      </Typography>
      <Box
        sx={{
          mx: 'auto',
          mt: 0.75,
          width: 140,
          height: 3,
          borderRadius: '999px',
          background: 'linear-gradient(90deg, transparent, #ef193c, transparent)',
        }}
      />
    </Box>

    <Box sx={{ width: '100%', maxWidth: 280 }}>
      <svg viewBox="0 0 300 220" width="100%" height="auto" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Counter */}
        <ellipse cx="150" cy="202" rx="140" ry="14" fill="#CBD5E1" fillOpacity="0.45" />
        {/* Potted Plant */}
        <path d="M44 152 C32 132, 24 114, 28 102 C38 112, 44 130, 48 152 Z" fill="#16A34A" />
        <path d="M48 152 C48 126, 48 102, 52 90 C58 108, 56 130, 52 152 Z" fill="#22C55E" />
        <path d="M52 152 C64 130, 74 114, 78 104 C68 116, 58 134, 54 152 Z" fill="#15803D" />
        <path d="M32 152 H68 L62 188 H38 L32 152 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />

        {/* POS Monitor */}
        <rect x="86" y="42" width="146" height="104" rx="10" fill="#0F172A" />
        <rect x="93" y="49" width="132" height="90" rx="6" fill="#FFFFFF" />
        {/* BillingPro logo on screen */}
        <rect x="144" y="68" width="30" height="24" rx="6" fill="#FFF1F3" />
        <path d="M150 75 H166 L164 84 H152 Z" stroke="#EF193C" strokeWidth="2" fill="none" />
        <text x="159" y="114" textAnchor="middle" fill="#0D1B3E" fontSize="15" fontWeight="800" fontFamily="sans-serif">
          Billing<tspan fill="#EF193C">Pro</tspan>
        </text>
        {/* Monitor Stand */}
        <path d="M148 146 H170 L176 176 H142 L148 146 Z" fill="#1E293B" />
        <ellipse cx="159" cy="178" rx="34" ry="6" fill="#0F172A" />

        {/* Thermal Receipt Printer */}
        <path d="M222 108 L254 108 L250 132 H218 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
        <rect x="224" y="114" width="22" height="2.5" rx="1" fill="#94A3B8" />
        <rect x="223" y="120" width="18" height="2.5" rx="1" fill="#CBD5E1" />
        <rect x="204" y="130" width="66" height="54" rx="10" fill="#1E293B" />
        <rect x="212" y="138" width="50" height="8" rx="3" fill="#0F172A" />
        <circle cx="256" cy="156" r="3" fill="#38BDF8" />
      </svg>
    </Box>
  </Box>
);

const ShopOwnerDashboard = ({ toggleTheme, darkMode }) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const shopId = user?.shopId;

  const fetchDashboard = useCallback(() => {
    if (!shopId) return;
    analyticsAPI
      .getShop(shopId, 'month')
      .then((res) => {
        setData(res.data);
        setError('');
      })
      .catch((err) => {
        setData((prev) => prev || {
          summary: { totalRevenue: 0, totalSales: 0, totalDiscount: 0, totalTax: 0 },
          trends: { revenue: 0, sales: 0, customers: 0 },
          lowStock: [],
          recentSales: [],
          dailySales: [],
          dailyCustomers: [],
          totalCustomers: 0,
          totalExpenses: 0,
        });
        setError(err.response?.data?.message || 'Unable to load dashboard data');
      });
  }, [shopId]);

  useEffect(() => {
    fetchDashboard();
    const intervalId = setInterval(fetchDashboard, 30000);
    const onFocus = () => fetchDashboard();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', onFocus);
    };
  }, [fetchDashboard]);

  const lowStockCount = data?.lowStock?.length || 0;
  const revenueSeries = useMemo(() => (data?.dailySales || []).map((d) => Number(d.revenue || 0)), [data]);
  const salesSeries = useMemo(() => (data?.dailySales || []).map((d) => Number(d.count || 0)), [data]);
  const customerSeries = useMemo(() => (data?.dailyCustomers || []).map((d) => Number(d.count || 0)), [data]);
  const lowStockSeries = useMemo(() => (data?.lowStock || []).map((p) => Number(p.stock || 0)), [data]);

  return (
    <Layout
      title="Shop Owner Dashboard"
      toggleTheme={toggleTheme}
      darkMode={darkMode}
      lowStockCount={lowStockCount}
    >
      {!shopId && (
        <Alert severity="warning" icon={<ErrorOutline />} sx={{ mb: 2.5, borderRadius: '14px' }}>
          No shop assigned to your account.
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2.5, borderRadius: '14px' }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {lowStockCount > 0 && (
        <Alert
          severity="warning"
          icon={<Warning />}
          sx={{ mb: 2.5, borderRadius: '14px' }}
          action={
            <Button color="inherit" size="small" onClick={() => navigate('/inventory')} sx={{ fontWeight: 700 }}>
              View Inventory
            </Button>
          }
        >
          {lowStockCount} product(s) are running low on stock!
        </Alert>
      )}

      {/* 4 KPI Stat Cards */}
      <Grid container spacing={2.25} sx={{ mb: 2.5 }}>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Monthly Revenue"
            value={formatCurrency(data?.summary?.totalRevenue || 0)}
            icon={<TrendingUp fontSize="small" />}
            gradient="linear-gradient(135deg, #2563eb 0%, #38bdf8 100%)"
            sparkColor="#1472ff"
            sparkId="rev"
            sparkPoints={revenueSeries}
            trend={data?.trends?.revenue}
            onClick={() => navigate('/analytics')}
            onRefresh={fetchDashboard}
            isDark={isDark}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Total Sales"
            value={data?.summary?.totalSales || 0}
            icon={<ShoppingCart fontSize="small" />}
            gradient="linear-gradient(135deg, #ff173d 0%, #ff5a76 100%)"
            sparkColor="#ef193c"
            sparkId="sales"
            sparkPoints={salesSeries}
            trend={data?.trends?.sales}
            onClick={() => navigate('/analytics')}
            onRefresh={fetchDashboard}
            isDark={isDark}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Customers"
            value={data?.totalCustomers || 0}
            icon={<People fontSize="small" />}
            gradient="linear-gradient(135deg, #2563eb 0%, #60a5fa 100%)"
            sparkColor="#2563eb"
            sparkId="cust"
            sparkPoints={customerSeries}
            trend={data?.trends?.customers}
            onClick={() => navigate('/customers')}
            onRefresh={fetchDashboard}
            isDark={isDark}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            title="Low Stock Items"
            value={lowStockCount}
            icon={<Warning fontSize="small" />}
            gradient="linear-gradient(135deg, #ef193c 0%, #fb7185 100%)"
            sparkColor="#ef193c"
            sparkId="stock"
            sparkPoints={lowStockSeries}
            onClick={() => navigate('/inventory')}
            onRefresh={fetchDashboard}
            isDark={isDark}
          />
        </Grid>
      </Grid>

      {/* 3 Quick Action Pill Buttons */}
      <Grid container spacing={2} sx={{ mb: 2.75 }}>
        <Grid item xs={12} sm={4}>
          <Button
            fullWidth
            onClick={() => navigate('/pos')}
            startIcon={<PointOfSale />}
            endIcon={<ChevronRight />}
            sx={{
              height: 54,
              borderRadius: '9999px',
              justifyContent: 'space-between',
              px: 3,
              fontSize: '0.96rem',
              fontWeight: 700,
              color: '#ffffff',
              background: 'linear-gradient(90deg, #ff173d 0%, #ff4b68 100%)',
              boxShadow: '0 10px 24px rgba(239, 25, 60, 0.28)',
              '&:hover': {
                background: 'linear-gradient(90deg, #e01134 0%, #f43f5e 100%)',
                boxShadow: '0 12px 28px rgba(239, 25, 60, 0.36)',
              },
            }}
          >
            Open POS System
          </Button>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Button
            fullWidth
            onClick={() => navigate('/products')}
            startIcon={<Inventory2Outlined sx={{ color: isDark ? '#e2e8f0' : '#0d1b3e' }} />}
            endIcon={<ChevronRight />}
            sx={{
              height: 54,
              borderRadius: '9999px',
              justifyContent: 'space-between',
              px: 3,
              fontSize: '0.96rem',
              fontWeight: 700,
              color: isDark ? '#f8fafc' : '#0d1b3e',
              backgroundColor: isDark ? 'rgba(30, 41, 59, 0.9)' : 'rgba(255, 255, 255, 0.94)',
              border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(226, 232, 240, 0.95)',
              boxShadow: '0 8px 22px rgba(15, 35, 80, 0.06)',
              '&:hover': {
                backgroundColor: isDark ? 'rgba(30, 41, 59, 1)' : '#ffffff',
              },
            }}
          >
            Manage Products
          </Button>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Button
            fullWidth
            onClick={() => navigate('/invoices')}
            startIcon={<ReceiptOutlined sx={{ color: isDark ? '#e2e8f0' : '#0d1b3e' }} />}
            endIcon={<ChevronRight />}
            sx={{
              height: 54,
              borderRadius: '9999px',
              justifyContent: 'space-between',
              px: 3,
              fontSize: '0.96rem',
              fontWeight: 700,
              color: isDark ? '#f8fafc' : '#0d1b3e',
              backgroundColor: isDark ? 'rgba(30, 41, 59, 0.9)' : 'rgba(255, 255, 255, 0.94)',
              border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(226, 232, 240, 0.95)',
              boxShadow: '0 8px 22px rgba(15, 35, 80, 0.06)',
              '&:hover': {
                backgroundColor: isDark ? 'rgba(30, 41, 59, 1)' : '#ffffff',
              },
            }}
          >
            View Invoices
          </Button>
        </Grid>
      </Grid>

      {/* Recent Sales Table + Right Branded Counter Scene */}
      <Grid container spacing={2.5} alignItems="stretch">
        <Grid item xs={12} lg={8.5}>
          <Paper
            sx={{
              borderRadius: '22px',
              overflow: 'hidden',
              backgroundColor: isDark ? 'rgba(15, 23, 42, 0.92)' : 'rgba(255, 255, 255, 0.94)',
              border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(255, 255, 255, 0.95)',
              boxShadow: isDark ? '0 10px 28px rgba(0,0,0,0.28)' : '0 12px 32px rgba(15, 35, 80, 0.06)',
              height: '100%',
            }}
          >
            <Box
              sx={{
                px: 2.75,
                py: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #f1f5f9',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <BarChart sx={{ color: '#ef193c', fontSize: 22 }} />
                <Typography
                  sx={{
                    fontSize: '1.08rem',
                    fontWeight: 800,
                    color: isDark ? '#f8fafc' : '#0a1938',
                  }}
                >
                  Recent Sales
                </Typography>
              </Box>
              <Button
                size="small"
                endIcon={<ArrowForward sx={{ fontSize: 15 }} />}
                onClick={() => navigate('/invoices')}
                sx={{
                  borderRadius: '9999px',
                  px: 1.75,
                  py: 0.5,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: '#ef193c',
                  backgroundColor: 'rgba(239, 25, 60, 0.08)',
                  '&:hover': { backgroundColor: 'rgba(239, 25, 60, 0.14)' },
                }}
              >
                View All
              </Button>
            </Box>

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow
                    sx={{
                      backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : '#f8fafc',
                    }}
                  >
                    <TableCell sx={{ fontWeight: 700, color: isDark ? '#cbd5e1' : '#334155', py: 1.35 }}>
                      Sale #
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, color: isDark ? '#cbd5e1' : '#334155' }}>
                      Customer
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, color: isDark ? '#cbd5e1' : '#334155' }}>
                      Amount
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, color: isDark ? '#cbd5e1' : '#334155' }}>
                      Payment
                    </TableCell>
                    <TableCell sx={{ fontWeight: 700, color: isDark ? '#cbd5e1' : '#334155' }}>
                      Date
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(data?.recentSales || []).map((sale) => (
                    <TableRow key={sale._id} hover>
                      <TableCell sx={{ fontWeight: 600, py: 1.35 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.85 }}>
                          <ReceiptOutlined sx={{ fontSize: 16, color: '#64748b' }} />
                          <span>{sale.saleNumber}</span>
                        </Box>
                      </TableCell>
                      <TableCell>{sale.customerName || 'Walk-in Customer'}</TableCell>
                      <TableCell sx={{ color: '#16a34a', fontWeight: 700 }}>
                        {formatCurrency(sale.total)}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={sale.paymentMethod || 'cash'}
                          size="small"
                          sx={{
                            height: 22,
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            backgroundColor: '#dcfce7',
                            color: '#15803d',
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ color: isDark ? '#94a3b8' : '#475569' }}>
                        {formatDate(sale.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                  {!data?.recentSales?.length && (
                    <TableRow>
                      <TableCell colSpan={5} align="center" sx={{ py: 4, color: '#64748b' }}>
                        No sales yet. Open POS System to start selling!
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} lg={3.5} sx={{ display: { xs: 'none', lg: 'block' } }}>
          <POSCounterIllustration isDark={isDark} />
        </Grid>
      </Grid>
    </Layout>
  );
};

export default ShopOwnerDashboard;
