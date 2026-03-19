import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Grid,
  Typography,
  Paper,
  Container,
  Stack,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Agriculture,
  DirectionsCar,
  Science,
  Assignment,
  Engineering,
  Analytics,
  Login as LoginIcon,
  PersonAdd as RegisterIcon
} from '@mui/icons-material';
import PageLayout, { DataCard } from './components/PageLayout';

const FeatureCard = ({ icon: Icon, title, description, onClick }) => (
  <DataCard
    icon={Icon}
    title={title}
    subtitle={description}
    sx={{ 
      cursor: 'pointer',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: 8
      }
    }}
    onClick={onClick}
  />
);

const LandingPage = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const features = [
    {
      icon: DirectionsCar,
      title: 'Vehicle Management',
      description: 'Track and manage your farming vehicles, maintenance schedules, and operational status with real-time monitoring.'
    },
    {
      icon: Agriculture,
      title: 'Crop Management',
      description: 'Monitor crop health, growth stages, and yield predictions with detailed analytics and weather integration.'
    },
    {
      icon: Science,
      title: 'Input Tracking',
      description: 'Manage fertilizers, pesticides, and other inputs with precise application records and cost tracking.'
    },
    {
      icon: Assignment,
      title: 'Application Records',
      description: 'Record and track all field applications with detailed logs, weather conditions, and equipment used.'
    },
    {
      icon: Engineering,
      title: 'Maintenance Tracking',
      description: 'Keep your equipment running smoothly with scheduled maintenance, repair logs, and cost tracking.'
    },
    {
      icon: Analytics,
      title: 'Data Analytics',
      description: 'Gain insights into your farming operations with comprehensive reports and performance metrics.'
    }
  ];

  const handleFeatureClick = (feature) => {
    // Navigate to appropriate page based on feature
    switch (feature.title) {
      case 'Vehicle Management':
        navigate('/vehicles');
        break;
      case 'Crop Management':
        navigate('/crops');
        break;
      case 'Input Tracking':
        navigate('/inputs');
        break;
      case 'Application Records':
        navigate('/applications');
        break;
      case 'Maintenance Tracking':
        navigate('/maintenance');
        break;
      case 'Data Analytics':
        navigate('/dashboard');
        break;
      default:
        break;
    }
  };

  return (
    <PageLayout
      title="Welcome to NHFarming"
      subtitle="Your comprehensive farm management solution for modern agriculture"
    >
      {/* Hero Section with Login/Register */}
      <Paper
        sx={{
          position: 'relative',
          backgroundColor: 'grey.800',
          color: 'white',
          mb: 4,
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',
          backgroundImage: 'linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url(https://images.unsplash.com/photo-1500937386664-56d1dfef3854?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80)',
          minHeight: '40vh',
          display: 'flex',
          alignItems: 'center',
          borderRadius: 3
        }}
      >
        <Container maxWidth="lg" sx={{ py: 6, textAlign: 'center' }}>
          <Typography
            component="h1"
            variant={isMobile ? "h3" : "h2"}
            color="inherit"
            gutterBottom
            sx={{ 
              fontWeight: 'bold',
              mb: 3,
              textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
            }}
          >
            NHFarming
          </Typography>
          <Typography 
            variant={isMobile ? "h6" : "h5"} 
            color="inherit" 
            paragraph 
            sx={{ 
              mb: 4,
              maxWidth: '800px',
              mx: 'auto',
              lineHeight: 1.6,
              textShadow: '1px 1px 2px rgba(0,0,0,0.5)'
            }}
          >
            Your comprehensive digital farming management solution. 
            Streamline operations, track performance, and maximize yields with our intuitive platform.
          </Typography>
          
          <Stack 
            direction={{ xs: 'column', sm: 'row' }} 
            spacing={2} 
            sx={{ 
              justifyContent: 'center',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 2
            }}
          >
            <Button
              variant="contained"
              size="large"
              startIcon={<LoginIcon />}
              onClick={() => navigate('/login')}
              sx={{ 
                minWidth: 140,
                py: 1.5,
                px: 3,
                fontSize: '1.1rem',
                fontWeight: 600
              }}
            >
              Login
            </Button>
            <Button
              variant="outlined"
              size="large"
              startIcon={<RegisterIcon />}
              onClick={() => navigate('/register')}
              sx={{ 
                minWidth: 140,
                py: 1.5,
                px: 3,
                fontSize: '1.1rem',
                fontWeight: 600,
                color: 'white',
                borderColor: 'white',
                '&:hover': {
                  borderColor: 'white',
                  backgroundColor: 'rgba(255,255,255,0.1)'
                }
              }}
            >
              Register
            </Button>
          </Stack>
        </Container>
      </Paper>

      {/* Features Section */}
      <Box sx={{ mb: 4 }}>
        <Typography
          component="h2"
          variant={isMobile ? "h4" : "h3"}
          align="center"
          color="text.primary"
          gutterBottom
          sx={{ 
            mb: 4,
            fontWeight: 600,
            maxWidth: '600px',
            mx: 'auto'
          }}
        >
          Why Choose NHFarming?
        </Typography>
        
        <Grid container spacing={3}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <FeatureCard
                {...feature}
                onClick={() => handleFeatureClick(feature)}
              />
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Call to Action */}
      <Paper 
        sx={{ 
          textAlign: 'center', 
          py: 6, 
          px: { xs: 2, md: 4 },
          maxWidth: '800px',
          mx: 'auto',
          bgcolor: 'primary.50',
          border: '1px solid',
          borderColor: 'primary.200',
          borderRadius: 3
        }}
      >
        <Typography 
          variant={isMobile ? "h5" : "h4"} 
          component="h3" 
          gutterBottom
          sx={{ 
            fontWeight: 600,
            mb: 2
          }}
        >
          Ready to Transform Your Farming Operations?
        </Typography>
        <Typography 
          variant="body1" 
          color="text.secondary" 
          paragraph 
          sx={{ 
            mb: 4,
            maxWidth: '600px',
            mx: 'auto',
            lineHeight: 1.7
          }}
        >
          Join thousands of farmers who have already digitized their operations with NHFarming.
          Start your free trial today and experience the future of farming management.
        </Typography>
        <Stack 
          direction={{ xs: 'column', sm: 'row' }} 
          spacing={2} 
          justifyContent="center" 
          sx={{ 
            flexWrap: 'wrap', 
            gap: 2
          }}
        >
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/register')}
            startIcon={<Agriculture />}
            sx={{ 
              minWidth: 160,
              py: 1.5,
              px: 3,
              fontSize: '1.1rem',
              fontWeight: 600
            }}
          >
            Get Started
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate('/login')}
            sx={{ 
              minWidth: 160,
              py: 1.5,
              px: 3,
              fontSize: '1.1rem',
              fontWeight: 600
            }}
          >
            Sign In
          </Button>
        </Stack>
      </Paper>
    </PageLayout>
  );
};

export default LandingPage; 