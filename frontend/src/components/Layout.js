import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Box,
  Divider,
  Drawer,
  IconButton,
  InputBase,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  AccountBalance,
  Analytics,
  ArrowForward,
  Assessment,
  Dashboard,
  DarkMode,
  Group,
  Inventory,
  KeyboardArrowDown,
  LightMode,
  LocalShipping,
  Logout,
  Menu as MenuIcon,
  NotificationsNone,
  People,
  PointOfSale,
  Receipt,
  Schedule,
  Search,
  Settings,
  ShoppingCart,
  Store,
  VerifiedUser,
  Warning,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const drawerWidth = 248;

const BillingProSidebarLogo = ({ shopName, isAdmin }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2.25, pt: 2.25, pb: 1.5 }}>
    <Box
      sx={{
        width: 40,
        height: 40,
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #fff1f3 0%, #ffe4e8 100%)',
        border: '1px solid rgba(239, 25, 60, 0.16)',
        flexShrink: 0,
      }}
    >
      <ShoppingCart sx={{ fontSize: 22, color: '#ef193c' }} />
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography
        noWrap
        sx={{
          fontSize: '1.35rem',
          fontWeight: 800,
          lineHeight: 1.05,
          letterSpacing: '-0.02em',
          color: '#0d1b3e',
        }}
      >
        {isAdmin ? (
          'AdminPanel'
        ) : (
          <>
            Billing
            <Box component="span" sx={{ color: '#ef193c' }}>
              Pro
            </Box>
          </>
        )}
      </Typography>
      <Typography
        noWrap
        sx={{
          fontSize: '0.68rem',
          fontWeight: 600,
          color: '#64748b',
          mt: 0.25,
        }}
      >
        {shopName || 'Smart • Simple • Secure'}
      </Typography>
    </Box>
  </Box>
);

const Layout = ({ children, title, toggleTheme, darkMode, lowStockCount = 0 }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { user, shop, logout } = useAuth();

  const isDark = theme.palette.mode === 'dark';
  const role = user?.role;

  const shopMenus = [
    { text: 'Dashboard', icon: <Dashboard fontSize="small" />, path: role === 'cashier' ? '/cashier' : '/shop-owner' },
    { text: 'POS System', icon: <PointOfSale fontSize="small" />, path: '/pos' },
    { text: 'Products', icon: <ShoppingCart fontSize="small" />, path: '/products' },
    { text: 'Inventory', icon: <Inventory fontSize="small" />, path: '/inventory', badge: lowStockCount },
    { text: 'Invoices', icon: <Receipt fontSize="small" />, path: '/invoices' },
    { text: 'Customers', icon: <People fontSize="small" />, path: '/customers' },
    { text: 'Analytics', icon: <Analytics fontSize="small" />, path: '/analytics' },
    { text: 'Reports', icon: <Assessment fontSize="small" />, path: '/reports' },
    { text: 'Expenses', icon: <AccountBalance fontSize="small" />, path: '/expenses' },
    { text: 'Suppliers', icon: <LocalShipping fontSize="small" />, path: '/suppliers' },
    { text: 'Employees', icon: <Group fontSize="small" />, path: '/employees' },
    { text: 'Settings', icon: <Settings fontSize="small" />, path: '/settings' },
  ];

  const adminPath = process.env.REACT_APP_ADMIN_SECRET_PATH || 'x7k9-super-admin-portal';
  const adminMenus = [
    { text: 'Platform Dashboard', icon: <Dashboard fontSize="small" />, path: `/${adminPath}` },
    { text: 'All Shops', icon: <Store fontSize="small" />, path: `/${adminPath}/shops` },
    { text: 'All Users', icon: <Group fontSize="small" />, path: `/${adminPath}/users` },
    { text: 'Audit Logs', icon: <Warning fontSize="small" />, path: `/${adminPath}/audit` },
    { text: 'Settings', icon: <Settings fontSize="small" />, path: '/settings' },
  ];

  const cashierMenus = [
    { text: 'Cashier Dashboard', icon: <Dashboard fontSize="small" />, path: '/cashier' },
    { text: 'POS System', icon: <PointOfSale fontSize="small" />, path: '/pos' },
    { text: 'Invoices', icon: <Receipt fontSize="small" />, path: '/invoices' },
    { text: 'Customers', icon: <People fontSize="small" />, path: '/customers' },
  ];

  const menus = role === 'website_owner' ? adminMenus : role === 'cashier' ? cashierMenus : shopMenus;

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    const match = menus.find((m) => m.text.toLowerCase().includes(q));
    if (match) {
      navigate(match.path);
      setSearchQuery('');
    }
  };

  const lastLoginText = user?.lastLogin
    ? new Date(user.lastLogin).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

  const drawerContent = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: isDark ? 'rgba(13, 23, 44, 0.98)' : 'rgba(255, 255, 255, 0.94)',
        borderRadius: { md: '22px' },
        border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(255, 255, 255, 0.95)',
        boxShadow: isDark ? 'none' : '0 14px 36px rgba(15, 35, 80, 0.08)',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ overflowY: 'auto', flex: 1 }}>
        <BillingProSidebarLogo
          shopName={role === 'website_owner' ? 'Platform Admin' : shop?.name}
          isAdmin={role === 'website_owner'}
        />

        <List sx={{ px: 1.5, py: 0.5 }}>
          {menus.map((item) => {
            const selected = location.pathname === item.path;
            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.4 }}>
                <ListItemButton
                  selected={selected}
                  onClick={() => {
                    navigate(item.path);
                    if (isMobile) setMobileOpen(false);
                  }}
                  sx={{
                    borderRadius: '9999px',
                    py: 0.85,
                    px: 1.75,
                    transition: 'background-color 0.15s ease, transform 0.15s ease',
                    ...(selected
                      ? {
                          background: 'linear-gradient(90deg, #ff173d 0%, #ff5a76 100%) !important',
                          color: '#ffffff',
                          boxShadow: '0 8px 20px rgba(239, 25, 60, 0.28)',
                        }
                      : {
                          color: isDark ? '#cbd5e1' : '#1e293b',
                          '&:hover': {
                            backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(20, 114, 255, 0.06)',
                          },
                        }),
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 34,
                      color: selected ? '#ffffff' : isDark ? '#94a3b8' : '#334155',
                    }}
                  >
                    {item.badge ? (
                      <Badge badgeContent={item.badge} color="error">
                        {item.icon}
                      </Badge>
                    ) : (
                      item.icon
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.text}
                    primaryTypographyProps={{
                      fontSize: '0.88rem',
                      fontWeight: selected ? 700 : 500,
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Bottom Promo Card matching Reference Image */}
      <Box sx={{ p: 1.5 }}>
        <Box
          onClick={() => navigate(role === 'website_owner' ? `/${adminPath}` : '/analytics')}
          sx={{
            cursor: 'pointer',
            p: 1.5,
            borderRadius: '18px',
            background: isDark
              ? 'linear-gradient(135deg, rgba(239,25,60,0.2), rgba(20,114,255,0.16))'
              : 'linear-gradient(135deg, #fff1f3 0%, #ffe4ea 100%)',
            border: '1px solid rgba(239, 25, 60, 0.16)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            transition: 'transform 0.15s ease',
            '&:hover': { transform: 'translateY(-1px)' },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
                color: '#fff',
                fontSize: '1rem',
                flexShrink: 0,
              }}
            >
              👑
            </Box>
            <Box>
              <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: isDark ? '#f8fafc' : '#0f172a', lineHeight: 1.2 }}>
                Grow Your Business
              </Typography>
              <Typography sx={{ fontSize: '0.72rem', fontWeight: 700, color: '#ef193c', lineHeight: 1.2 }}>
                with BillingPro
              </Typography>
            </Box>
          </Box>
          <Box
            sx={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#ef193c',
              color: '#ffffff',
              flexShrink: 0,
            }}
          >
            <ArrowForward sx={{ fontSize: 15 }} />
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        width: '100%',
      }}
    >
      {/* Navigation Sidebar */}
      <Box
        component="nav"
        sx={{
          width: { md: drawerWidth + 24 },
          flexShrink: { md: 0 },
          p: { md: 1.5 },
        }}
      >
        <Drawer
          variant={isMobile ? 'temporary' : 'permanent'}
          open={isMobile ? mobileOpen : true}
          onClose={() => setMobileOpen(false)}
          PaperProps={{
            sx: {
              width: drawerWidth,
              border: 'none',
              background: 'transparent',
              boxShadow: 'none',
              position: isMobile ? 'fixed' : 'sticky',
              top: isMobile ? 0 : 12,
              height: isMobile ? '100%' : 'calc(100vh - 24px)',
              overflow: 'visible',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      </Box>

      {/* Main Content Area */}
      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          px: { xs: 1.5, sm: 2.5, md: 3 },
          pt: { xs: 1.5, md: 2 },
          pb: 2,
        }}
      >
        {/* Clean Top Header Bar */}
        <Box
          component="header"
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
            mb: 2.5,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <IconButton
              onClick={() => setMobileOpen(!mobileOpen)}
              sx={{
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.85)',
                border: '1px solid rgba(203, 213, 225, 0.5)',
                display: { md: 'none' },
              }}
            >
              <MenuIcon />
            </IconButton>
            <Box>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: '1.2rem', sm: '1.45rem' },
                  color: isDark ? '#f8fafc' : '#0a1938',
                  lineHeight: 1.15,
                }}
              >
                {title}
              </Typography>
              <Typography
                sx={{
                  fontSize: '0.84rem',
                  fontWeight: 500,
                  color: isDark ? '#94a3b8' : '#475569',
                }}
              >
                Welcome back, {user?.name || 'User'}! 👋
              </Typography>
            </Box>
          </Box>

          {/* Right Header Controls: Search + Bell + Theme + Avatar */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box
              component="form"
              onSubmit={handleQuickSearch}
              sx={{
                display: { xs: 'none', sm: 'flex' },
                alignItems: 'center',
                px: 2,
                py: 0.6,
                borderRadius: '9999px',
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.9)',
                border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(226, 232, 240, 0.9)',
                boxShadow: '0 4px 14px rgba(15, 35, 80, 0.05)',
                width: { sm: 210, md: 250 },
              }}
            >
              <Search sx={{ fontSize: 18, color: '#64748b', mr: 1 }} />
              <InputBase
                placeholder="Search anything..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={{ fontSize: '0.85rem', width: '100%' }}
              />
            </Box>

            <IconButton
              onClick={() => navigate('/inventory')}
              sx={{
                width: 40,
                height: 40,
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.9)',
                border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(226, 232, 240, 0.9)',
                boxShadow: '0 4px 14px rgba(15, 35, 80, 0.05)',
              }}
            >
              <Badge badgeContent={lowStockCount || 0} color="error">
                <NotificationsNone sx={{ fontSize: 20, color: isDark ? '#e2e8f0' : '#1e293b' }} />
              </Badge>
            </IconButton>

            {toggleTheme && (
              <IconButton
                onClick={toggleTheme}
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                sx={{
                  width: 40,
                  height: 40,
                  backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.9)',
                  border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(226, 232, 240, 0.9)',
                  boxShadow: '0 4px 14px rgba(15, 35, 80, 0.05)',
                }}
              >
                {darkMode ? <LightMode sx={{ fontSize: 19 }} /> : <DarkMode sx={{ fontSize: 19, color: '#1e293b' }} />}
              </IconButton>
            )}

            <Box
              onClick={(e) => setAnchorEl(e.currentTarget)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                pl: 0.5,
                pr: 1,
                py: 0.4,
                borderRadius: '9999px',
                cursor: 'pointer',
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.9)',
                border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(226, 232, 240, 0.9)',
                boxShadow: '0 4px 14px rgba(15, 35, 80, 0.05)',
              }}
            >
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #2563eb 0%, #38bdf8 100%)',
                }}
              >
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </Avatar>
              <KeyboardArrowDown sx={{ fontSize: 18, color: '#64748b' }} />
            </Box>

            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
              <MenuItem disabled>
                <Typography variant="body2" fontWeight={600}>
                  {user?.name} ({user?.role?.replace('_', ' ')})
                </Typography>
              </MenuItem>
              <Divider />
              <MenuItem onClick={() => { setAnchorEl(null); navigate('/settings'); }}>
                <ListItemIcon><Settings fontSize="small" /></ListItemIcon> Settings
              </MenuItem>
              <MenuItem onClick={() => { logout(); navigate('/login'); }}>
                <ListItemIcon><Logout fontSize="small" /></ListItemIcon> Logout
              </MenuItem>
            </Menu>
          </Box>
        </Box>

        {/* Page Body */}
        <Box component="main" sx={{ flex: 1, minWidth: 0 }}>
          {children}
        </Box>

        {/* Bottom Status Footer Bar */}
        <Box
          component="footer"
          sx={{
            mt: 3,
            px: 2.5,
            py: 1.25,
            borderRadius: '16px',
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.88)',
            border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(226, 232, 240, 0.9)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.5,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <VerifiedUser sx={{ fontSize: 17, color: '#16a34a' }} />
            <Typography sx={{ fontSize: '0.8rem', fontWeight: 500, color: isDark ? '#cbd5e1' : '#334155' }}>
              Your data is safe and secure
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Schedule sx={{ fontSize: 16, color: '#64748b' }} />
              <Typography sx={{ fontSize: '0.78rem', color: isDark ? '#94a3b8' : '#475569' }}>
                Last Login: {lastLoginText}
              </Typography>
            </Box>
            <Typography sx={{ fontSize: '0.78rem', color: '#94a3b8', display: { xs: 'none', sm: 'inline' } }}>
              |
            </Typography>
            <Typography sx={{ fontSize: '0.78rem', fontWeight: 600, color: isDark ? '#cbd5e1' : '#334155' }}>
              Version 1.0.0
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Layout;
