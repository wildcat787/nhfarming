import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  useTheme,
  useMediaQuery,
  Avatar,
  Menu,
  MenuItem,
  Chip
} from '@mui/material';
import {
  Menu as MenuIcon,
  Home as HomeIcon,
  DirectionsCar as VehiclesIcon,
  Agriculture as CropsIcon,
  Science as InputsIcon,
  Assignment as ApplicationsIcon,
  Engineering as MaintenanceIcon,
  BugReport as ObservationsIcon,
  Terrain as FieldsIcon,
  People as UsersIcon,
  AccountCircle as AccountIcon,
  Logout as LogoutIcon,
  Brightness4 as DarkIcon,
  Brightness7 as LightIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { useAuth } from './AuthContext';
import { useTheme as useThemeContext } from './ThemeContext';

const NavBar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useThemeContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  
  const themeContext = useTheme();
  const isMobile = useMediaQuery(themeContext.breakpoints.down('md'));

  const navigationItems = [
    { text: 'Home', path: '/', icon: <HomeIcon /> },
    { text: 'Fields', path: '/fields', icon: <FieldsIcon /> },
    { text: 'Crops', path: '/crops', icon: <CropsIcon /> },
    { text: 'Vehicles', path: '/vehicles', icon: <VehiclesIcon /> },
    { text: 'Inputs', path: '/inputs', icon: <InputsIcon /> },
    { text: 'Applications', path: '/applications', icon: <ApplicationsIcon /> },
    { text: 'Maintenance', path: '/maintenance', icon: <MaintenanceIcon /> },
    { text: 'Observations', path: '/observations', icon: <ObservationsIcon /> },
    { text: 'Users', path: '/users', icon: <UsersIcon /> }
  ];

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleNavigation = (path) => {
    navigate(path);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
    navigate('/');
  };

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const drawer = (
    <Box sx={{ width: 250 }}>
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        p: 2,
        borderBottom: `1px solid ${themeContext.palette.divider}`
      }}>
        <Typography variant="h6" component="div" sx={{ fontWeight: 600 }}>
          NHFarming
        </Typography>
        <IconButton
          onClick={handleDrawerToggle}
          sx={{ ml: 'auto' }}
        >
          <CloseIcon />
        </IconButton>
      </Box>
      
      <List sx={{ pt: 1 }}>
        {navigationItems.map((item) => (
          <ListItem
            key={item.text}
            button
            onClick={() => handleNavigation(item.path)}
            sx={{
              mx: 1,
              mb: 0.5,
              borderRadius: 2,
              backgroundColor: isActive(item.path) 
                ? themeContext.palette.primary.main 
                : 'transparent',
              color: isActive(item.path) 
                ? themeContext.palette.primary.contrastText 
                : 'inherit',
              '&:hover': {
                backgroundColor: isActive(item.path)
                  ? themeContext.palette.primary.dark
                  : themeContext.palette.action.hover,
              }
            }}
          >
            <ListItemIcon sx={{ 
              color: isActive(item.path) 
                ? themeContext.palette.primary.contrastText 
                : 'inherit',
              minWidth: 40
            }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText 
              primary={item.text} 
              sx={{ 
                '& .MuiTypography-root': { 
                  fontWeight: isActive(item.path) ? 600 : 400 
                } 
              }}
            />
          </ListItem>
        ))}
      </List>
      
      <Divider sx={{ my: 2 }} />
      
      <Box sx={{ p: 2 }}>
        <Button
          fullWidth
          variant="outlined"
          startIcon={theme === 'dark' ? <LightIcon /> : <DarkIcon />}
          onClick={toggleTheme}
          sx={{ mb: 2 }}
        >
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </Button>
      </Box>
    </Box>
  );

  return (
    <>
      <AppBar 
        position="sticky" 
        elevation={1}
        sx={{ 
          backgroundColor: themeContext.palette.background.paper,
          color: themeContext.palette.text.primary,
          borderBottom: `1px solid ${themeContext.palette.divider}`
        }}
      >
        <Toolbar sx={{ px: { xs: 1, sm: 2, md: 3 } }}>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          
          <Typography 
            variant="h6" 
            component="div" 
            sx={{ 
              flexGrow: 1, 
              fontWeight: 700,
              color: themeContext.palette.primary.main,
              cursor: 'pointer'
            }}
            onClick={() => navigate('/')}
          >
            NHFarming
          </Typography>

          {/* Desktop Navigation */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
            {navigationItems.map((item) => (
              <Button
                key={item.text}
                color="inherit"
                startIcon={item.icon}
                onClick={() => handleNavigation(item.path)}
                sx={{
                  px: 2,
                  py: 1,
                  borderRadius: 2,
                  backgroundColor: isActive(item.path) 
                    ? themeContext.palette.primary.main 
                    : 'transparent',
                  color: isActive(item.path) 
                    ? themeContext.palette.primary.contrastText 
                    : 'inherit',
                  '&:hover': {
                    backgroundColor: isActive(item.path)
                      ? themeContext.palette.primary.dark
                      : themeContext.palette.action.hover,
                  }
                }}
              >
                {item.text}
              </Button>
            ))}
          </Box>

          {/* Theme Toggle */}
          <IconButton
            color="inherit"
            onClick={toggleTheme}
            sx={{ ml: 1, display: { xs: 'none', md: 'flex' } }}
          >
            {theme === 'dark' ? <LightIcon /> : <DarkIcon />}
          </IconButton>

          {/* User Menu */}
          {user && (
            <Box sx={{ ml: 2, display: 'flex', alignItems: 'center' }}>
              <Chip
                label={user.role === 'admin' ? 'Admin' : 'User'}
                size="small"
                color={user.role === 'admin' ? 'warning' : 'default'}
                sx={{ mr: 1, display: { xs: 'none', sm: 'flex' } }}
              />
              <IconButton
                onClick={handleMenuOpen}
                sx={{ p: 0.5 }}
              >
                <Avatar sx={{ width: 32, height: 32, bgcolor: themeContext.palette.primary.main }}>
                  <AccountIcon />
                </Avatar>
              </IconButton>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile.
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { 
            boxSizing: 'border-box', 
            width: 250,
            backgroundColor: themeContext.palette.background.paper,
            color: themeContext.palette.text.primary
          },
        }}
      >
        {drawer}
      </Drawer>

      {/* User Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            mt: 1,
            minWidth: 200,
            backgroundColor: themeContext.palette.background.paper,
            border: `1px solid ${themeContext.palette.divider}`,
            boxShadow: themeContext.shadows[8]
          }
        }}
      >
        <MenuItem onClick={() => { handleMenuClose(); navigate('/account'); }}>
          <ListItemIcon>
            <AccountIcon fontSize="small" />
          </ListItemIcon>
          Account
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>
    </>
  );
};

export default NavBar; 