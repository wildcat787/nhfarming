import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Chip,
  Fab,
  ImageList,
  ImageListItem,
  ImageListItemBar,
  Alert,
  Snackbar,
  CircularProgress,
  Divider
} from '@mui/material';
import {
  Add as AddIcon,
  CameraAlt as CameraIcon,
  PhotoLibrary as GalleryIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  BugReport as BugIcon,
  LocalFlorist as CropIcon,
  LocationOn as LocationIcon,
  AttachMoney as MoneyIcon,
  CloudUpload as UploadIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { apiRequest } from './api';
import DatabaseErrorHandler from './components/DatabaseErrorHandler';
import PageLayout, { ContentCard, DataCard, EmptyState } from './components/PageLayout';

const ObservationsPage = () => {
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [observations, setObservations] = useState([]);
  const [crops, setCrops] = useState([]);
  const [fields, setFields] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [viewingRecord, setViewingRecord] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    damage_type: '',
    severity: '',
    crop_id: '',
    field_id: '',
    season_year: new Date().getFullYear(),
    location_notes: '',
    estimated_loss: '',
    treatment_applied: '',
    weather_conditions: '',
    date_observed: new Date().toISOString().split('T')[0]
  });
  
  // Photo handling
  const [photos, setPhotos] = useState([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const fileInputRef = useRef();
  const cameraInputRef = useRef();
  
  // Damage types and severity options
  const damageTypes = [
    'Chemical Damage',
    'Insect Damage',
    'Disease',
    'Weather Damage',
    'Nutrient Deficiency',
    'Weed Competition',
    'Equipment Damage',
    'Animal Damage',
    'Other'
  ];
  
  const severityLevels = [
    'Low',
    'Moderate',
    'High',
    'Critical'
  ];

  // Load data
  useEffect(() => {
  const loadData = async () => {
      setIsLoading(true);
      setError(null);
      try {
      const [observationsData, cropsData, fieldsData] = await Promise.all([
        apiRequest('/observations'),
        apiRequest('/crops'),
          apiRequest('/fields'),
      ]);
      setObservations(observationsData);
      setCrops(cropsData);
      setFields(fieldsData);
      } catch (error) {
        console.error('Error loading data:', error);
        setError(error);
        setSnackbar({ open: true, message: 'Failed to load data', severity: 'error' });
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, []);

  // Cleanup photo URLs on unmount
  useEffect(() => {
    return () => {
      photos.forEach(photo => {
        if (photo.preview) {
        URL.revokeObjectURL(photo.preview);
      }
    });
  };
  }, [photos]);





  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploadingPhotos(true);
    
    try {
      const formDataToSend = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key] !== '') {
          formDataToSend.append(key, formData[key]);
        }
      });
      
      photos.forEach(photo => {
        formDataToSend.append('photos', photo);
      });
      
      if (editingRecord) {
        await apiRequest(`/observations/${editingRecord.id}`, {
          method: 'PUT',
          body: formDataToSend,
        });
        setSnackbar({ open: true, message: 'Observation updated successfully!', severity: 'success' });
      } else {
        await apiRequest('/observations', {
          method: 'POST',
          body: formDataToSend,
        });
        setSnackbar({ open: true, message: 'Observation added successfully!', severity: 'success' });
      }
      
      setOpenDialog(false);
      setEditingRecord(null);
      setPhotos([]);
      setFormData({
        title: '',
        description: '',
        damage_type: '',
        severity: '',
        crop_id: '',
        field_id: '',
        season_year: new Date().getFullYear(),
        location_notes: '',
        estimated_loss: '',
        treatment_applied: '',
        weather_conditions: '',
        date_observed: new Date().toISOString().split('T')[0]
      });
      
      // Refresh observations
      const updatedObservations = await apiRequest('/observations');
      setObservations(updatedObservations);
    } catch (error) {
      setSnackbar({ open: true, message: error.message, severity: 'error' });
    } finally {
      setUploadingPhotos(false);
    }
  };

  // Delete observation
  const handleDeleteObservation = async (observationId) => {
      try {
                  await apiRequest(`/observations/${observationId}`, { method: 'DELETE' });
      setObservations(observations.filter(o => o.id !== observationId));
      setSnackbar({ open: true, message: 'Observation deleted successfully!', severity: 'success' });
      } catch (error) {
      setSnackbar({ open: true, message: error.message, severity: 'error' });
    }
  };


  // Get severity color
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'Low': return 'success';
      case 'Moderate': return 'warning';
      case 'High': return 'error';
      case 'Critical': return 'error';
      default: return 'default';
    }
  };

  const handleEdit = (observation) => {
    setEditingRecord(observation);
    setFormData({
      title: observation.title || '',
      description: observation.description || '',
      damage_type: observation.damage_type || '',
      severity: observation.severity || '',
      crop_id: observation.crop_id || '',
      field_id: observation.field_id || '',
      season_year: observation.season_year || new Date().getFullYear(),
      location_notes: observation.location_notes || '',
      estimated_loss: observation.estimated_loss || '',
      treatment_applied: observation.treatment_applied || '',
      weather_conditions: observation.weather_conditions || '',
      date_observed: observation.date_observed || new Date().toISOString().split('T')[0]
    });
    setPhotos([]);
    setOpenDialog(true);
  };

  const handlePhotoUpload = (event) => {
    const files = Array.from(event.target.files);
    if (files.length > 0) {
      setPhotos(prev => [...prev, ...files]);
    }
  };

  const removePhoto = (index) => {
    setPhotos(prev => {
      const newPhotos = prev.filter((_, i) => i !== index);
      return newPhotos;
    });
  };

  const openCamera = () => {
    cameraInputRef.current?.click();
  };

  const openGallery = () => {
    fileInputRef.current?.click();
  };

  if (error) {
    return <DatabaseErrorHandler error={error} />;
  }

  return (
    <PageLayout
      title="Crop Observations"
      subtitle="Track and document crop observations, damage, and field conditions"
      actions={
                  <Button
            variant="contained"
            startIcon={<AddIcon />}
          onClick={() => setOpenDialog(true)}
          sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
          >
            Add Observation
          </Button>
      }
    >
      {/* Records List */}
      <ContentCard title="Recent Observations">
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
              <CircularProgress />
            </Box>
          ) : observations.length === 0 ? (
          <EmptyState
            icon={BugIcon}
            title="No observations found"
            description="Start tracking crop observations by adding your first entry"
            action={
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setOpenDialog(true)}
              >
                Add First Observation
              </Button>
            }
          />
          ) : (
            <Grid container spacing={2}>
              {observations.map((observation) => (
              <Grid item xs={12} md={6} lg={4} key={`observation-${observation.id}`}>
                <DataCard
                  icon={BugIcon}
                  title={observation.title}
                  subtitle={observation.description}
                  chips={[
                    {
                      label: observation.damage_type,
                      color: 'primary',
                      variant: 'outlined',
                      icon: <BugIcon />
                    },
                    ...(observation.crop_type ? [{
                      label: observation.crop_type,
                      color: 'success',
                      variant: 'outlined',
                      icon: <CropIcon />
                    }] : []),
                    ...(observation.field_name ? [{
                      label: observation.field_name,
                      color: 'info',
                      variant: 'outlined',
                      icon: <LocationIcon />
                    }] : [])
                  ]}
                  actions={
                    <>
                      <IconButton
                        color="primary"
                        onClick={() => setViewingRecord(observation)}
                        title="View Details"
                        size="small"
                      >
                        <ViewIcon />
                      </IconButton>
                      <IconButton
                        color="primary"
                        onClick={() => handleEdit(observation)}
                        title="Edit"
                          size="small"
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        color="error"
                        onClick={() => handleDeleteObservation(observation.id)}
                        title="Delete"
                          size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </>
                  }
                >
                      {observation.photos && observation.photos.length > 0 && (
                        <Box sx={{ mb: 2 }}>
                          <ImageList sx={{ width: '100%', height: 120 }} cols={3} rowHeight={100}>
                            {observation.photos.slice(0, 3).map((photo) => (
                              <ImageListItem key={photo.id}>
                                <img
                                  src={`/api/uploads/observations/${photo.filename}`}
                                  alt="Observation photo"
                                  loading="lazy"
                                  style={{ cursor: 'pointer' }}
                                  onClick={() => setViewingRecord(observation)}
                                />
                              </ImageListItem>
                            ))}
                          </ImageList>
                          {observation.photos.length > 3 && (
                            <Typography variant="caption" color="text.secondary">
                                                              +{observation.photos.length - 3} more photos
                            </Typography>
                          )}
                        </Box>
                      )}
                      
                      <Typography variant="caption" color="text.secondary">
                    Observed: {new Date(observation.date_observed).toLocaleDateString()}
                      </Typography>
                </DataCard>
                </Grid>
              ))}
            </Grid>
          )}
      </ContentCard>

      {/* Add/Edit Dialog */}
      <Dialog 
        open={openDialog} 
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {editingRecord ? 'Edit Observation' : 'Add New Observation'}
        </DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                  label="Title"
                value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                required
              />
            </Grid>
              <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                  <InputLabel>Damage Type</InputLabel>
                <Select
                  value={formData.damage_type}
                    label="Damage Type"
                    onChange={(e) => setFormData({...formData, damage_type: e.target.value})}
                  >
                    {damageTypes.map(type => (
                      <MenuItem key={type} value={type}>{type}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
              <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Severity</InputLabel>
                <Select
                  value={formData.severity}
                  label="Severity"
                    onChange={(e) => setFormData({...formData, severity: e.target.value})}
                  >
                    {severityLevels.map(level => (
                      <MenuItem key={level} value={level}>{level}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Date Observed"
                  type="date"
                  value={formData.date_observed}
                  onChange={(e) => setFormData({...formData, date_observed: e.target.value})}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  multiline
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  required
                />
            </Grid>
            
              <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Crop</InputLabel>
                <Select
                  value={formData.crop_id}
                  label="Crop"
                    onChange={(e) => setFormData({...formData, crop_id: e.target.value})}
                >
                  <MenuItem value="">None</MenuItem>
                    {crops.map(crop => (
                    <MenuItem key={crop.id} value={crop.id}>
                      {crop.crop_type} - {crop.field_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
              <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Field</InputLabel>
                <Select
                  value={formData.field_id}
                  label="Field"
                    onChange={(e) => setFormData({...formData, field_id: e.target.value})}
                >
                  <MenuItem value="">None</MenuItem>
                    {fields.map(field => (
                    <MenuItem key={field.id} value={field.id}>
                      {field.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
              <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Season Year"
                type="number"
                value={formData.season_year}
                  onChange={(e) => setFormData({...formData, season_year: e.target.value})}
              />
            </Grid>
              <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                  label="Estimated Loss"
                type="number"
                value={formData.estimated_loss}
                  onChange={(e) => setFormData({...formData, estimated_loss: e.target.value})}
                InputProps={{
                    endAdornment: <Typography variant="caption">%</Typography>
                }}
              />
            </Grid>
            
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Treatment Applied"
                  value={formData.treatment_applied}
                  onChange={(e) => setFormData({...formData, treatment_applied: e.target.value})}
                />
              </Grid>
              <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Weather Conditions"
                value={formData.weather_conditions}
                  onChange={(e) => setFormData({...formData, weather_conditions: e.target.value})}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                  label="Location Notes"
                multiline
                rows={2}
                  value={formData.location_notes}
                  onChange={(e) => setFormData({...formData, location_notes: e.target.value})}
              />
            </Grid>
            
            <Grid item xs={12}>
                <Box sx={{ mb: 2 }}>
              <Typography variant="h6" gutterBottom>
                Photos
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <Button
                  variant="outlined"
                      startIcon={<CameraIcon />}
                      onClick={openCamera}
                      disabled={photos.length >= 5}
                >
                      Camera
                </Button>
                <Button
                  variant="outlined"
                      startIcon={<GalleryIcon />}
                      onClick={openGallery}
                      disabled={photos.length >= 5}
                >
                      Gallery
                </Button>
              </Box>
                  
                  {photos.length > 0 && (
                    <Grid container spacing={1}>
                      {photos.map((photo, index) => (
                        <Grid item xs={6} sm={4} md={3} key={index}>
                          <Box sx={{ position: 'relative' }}>
                            <img
                              src={URL.createObjectURL(photo)}
                              alt={`Photo ${index + 1}`}
                              style={{
                                width: '100%',
                                height: 100,
                                objectFit: 'cover',
                                borderRadius: 8
                              }}
                            />
                            <IconButton
                              size="small"
                              sx={{
                                position: 'absolute',
                                top: 4,
                                right: 4,
                                bgcolor: 'rgba(0,0,0,0.5)',
                                color: 'white',
                                '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' }
                              }}
                              onClick={() => removePhoto(index)}
                            >
                              <CloseIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        </Grid>
                      ))}
                    </Grid>
                  )}
              
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                     onChange={handlePhotoUpload}
                style={{ display: 'none' }}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                     onChange={handlePhotoUpload}
                style={{ display: 'none' }}
              />
                </Box>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            type="submit" 
            variant="contained"
            disabled={uploadingPhotos}
            startIcon={uploadingPhotos ? <CircularProgress size={20} /> : <UploadIcon />}
          >
            {uploadingPhotos ? 'Saving...' : (editingRecord ? 'Update' : 'Save')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog 
        open={!!viewingRecord} 
        onClose={() => setViewingRecord(null)}
        maxWidth="md"
        fullWidth
      >
        {viewingRecord && (
          <>
            <DialogTitle>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <BugIcon color="primary" />
                {viewingRecord.title}
              </Box>
            </DialogTitle>
            <DialogContent>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>Details</Typography>
                  <Typography variant="body2" paragraph>
                    <strong>Description:</strong> {viewingRecord.description}
                  </Typography>
                  <Typography variant="body2" paragraph>
                    <strong>Damage Type:</strong> {viewingRecord.damage_type}
                  </Typography>
                  <Typography variant="body2" paragraph>
                    <strong>Severity:</strong> {viewingRecord.severity}
                  </Typography>
                  <Typography variant="body2" paragraph>
                    <strong>Date Observed:</strong> {new Date(viewingRecord.date_observed).toLocaleDateString()}
                  </Typography>
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>Location & Crop</Typography>
                  {viewingRecord.crop_type && (
                    <Typography variant="body2" paragraph>
                      <strong>Crop:</strong> {viewingRecord.crop_type}
                    </Typography>
                  )}
                  {viewingRecord.field_name && (
                    <Typography variant="body2" paragraph>
                      <strong>Field:</strong> {viewingRecord.field_name}
                    </Typography>
                  )}
                  {viewingRecord.location_notes && (
                    <Typography variant="body2" paragraph>
                      <strong>Location Notes:</strong> {viewingRecord.location_notes}
                    </Typography>
                  )}
                  {viewingRecord.estimated_loss && (
                    <Typography variant="body2" paragraph>
                      <strong>Estimated Loss:</strong> {viewingRecord.estimated_loss}%
                    </Typography>
                  )}
                </Grid>
                
                {viewingRecord.photos && viewingRecord.photos.length > 0 && (
                  <Grid item xs={12}>
                    <Typography variant="h6" gutterBottom>Photos</Typography>
                    <ImageList sx={{ width: '100%', height: 300 }} cols={3} rowHeight={200}>
                      {viewingRecord.photos.map((photo) => (
                        <ImageListItem key={photo.id}>
                          <img
                            src={`/api/uploads/observations/${photo.filename}`}
                            alt="Observation photo"
                            loading="lazy"
                          />
                        </ImageListItem>
                      ))}
                    </ImageList>
                  </Grid>
                )}
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setViewingRecord(null)}>Close</Button>
              <Button 
                variant="contained" 
                onClick={() => {
                  handleEdit(viewingRecord);
                  setViewingRecord(null);
                }}
              >
                Edit
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </PageLayout>
  );
};

export default ObservationsPage;
