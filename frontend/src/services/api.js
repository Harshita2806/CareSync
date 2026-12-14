/**
 * API Service wrapper for CareSync full-stack communication
 * Connects React frontend with Express REST endpoints
 */

const API_BASE_URL = '/api';

const getHeaders = (isFormData = false) => {
  const headers = {};
  const token = localStorage.getItem('caresync_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
};

export const api = {
  // Authentication
  login: async (credentials) => {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(credentials)
    });
    return res.json();
  },

  register: async (userData) => {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(userData)
    });
    return res.json();
  },

  getProfile: async () => {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: getHeaders()
    });
    return res.json();
  },

  updateProfile: async (profileData) => {
    const res = await fetch(`${API_BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(profileData)
    });
    return res.json();
  },

  // Wellness
  logWellness: async (vitals) => {
    const res = await fetch(`${API_BASE_URL}/wellness`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(vitals)
    });
    return res.json();
  },

  getWellnessHistory: async (limit = 14) => {
    const res = await fetch(`${API_BASE_URL}/wellness/history?limit=${limit}`, {
      headers: getHeaders()
    });
    return res.json();
  },

  getWellnessSummary: async () => {
    const res = await fetch(`${API_BASE_URL}/wellness/summary`, {
      headers: getHeaders()
    });
    return res.json();
  },

  // Appointments & Doctors
  getDoctors: async (specialty = '', search = '', includeInactive = false) => {
    let url = `${API_BASE_URL}/appointments/doctors`;
    const params = new URLSearchParams();
    if (specialty && specialty !== 'All') params.append('specialty', specialty);
    if (search) params.append('search', search);
    if (includeInactive) params.append('includeInactive', 'true');
    if (params.toString()) url += `?${params.toString()}`;

    const res = await fetch(url, { headers: getHeaders() });
    return res.json();
  },

  createDoctor: async (doctorData) => {
    const res = await fetch(`${API_BASE_URL}/appointments/doctors`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(doctorData)
    });
    return res.json();
  },

  updateDoctorSlots: async (id, data) => {
    const res = await fetch(`${API_BASE_URL}/appointments/doctors/${id}/slots`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  deleteDoctor: async (id) => {
    const res = await fetch(`${API_BASE_URL}/appointments/doctors/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return res.json();
  },

  checkSlots: async (doctorId, date) => {
    const res = await fetch(`${API_BASE_URL}/appointments/check-slots?doctorId=${doctorId}&date=${date}`, {
      headers: getHeaders()
    });
    return res.json();
  },

  bookAppointment: async (bookingData) => {
    const res = await fetch(`${API_BASE_URL}/appointments/book`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(bookingData)
    });
    return res.json();
  },

  getMyAppointments: async () => {
    const res = await fetch(`${API_BASE_URL}/appointments/my`, {
      headers: getHeaders()
    });
    return res.json();
  },

  cancelAppointment: async (id) => {
    const res = await fetch(`${API_BASE_URL}/appointments/${id}/cancel`, {
      method: 'PATCH',
      headers: getHeaders()
    });
    return res.json();
  },

  rescheduleAppointment: async (id, data) => {
    const res = await fetch(`${API_BASE_URL}/appointments/${id}/reschedule`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  updateAppointmentStatus: async (id, data) => {
    const res = await fetch(`${API_BASE_URL}/appointments/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Medical Records (Multer Upload)
  uploadRecord: async (formData) => {
    const res = await fetch(`${API_BASE_URL}/records/upload`, {
      method: 'POST',
      headers: getHeaders(true),
      body: formData
    });
    return res.json();
  },

  getRecords: async (category = '', search = '') => {
    let url = `${API_BASE_URL}/records`;
    const params = new URLSearchParams();
    if (category && category !== 'All') params.append('category', category);
    if (search) params.append('search', search);
    if (params.toString()) url += `?${params.toString()}`;

    const res = await fetch(url, { headers: getHeaders() });
    return res.json();
  },

  deleteRecord: async (id) => {
    const res = await fetch(`${API_BASE_URL}/records/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return res.json();
  },

  // Nutrition
  logMeal: async (mealData) => {
    const res = await fetch(`${API_BASE_URL}/nutrition/meals`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(mealData)
    });
    return res.json();
  },

  getMeals: async (date = '') => {
    let url = `${API_BASE_URL}/nutrition/meals`;
    if (date) url += `?date=${date}`;
    const res = await fetch(url, { headers: getHeaders() });
    return res.json();
  },

  deleteMeal: async (id) => {
    const res = await fetch(`${API_BASE_URL}/nutrition/meals/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return res.json();
  },

  // Health Goals
  getGoals: async () => {
    const res = await fetch(`${API_BASE_URL}/goals`, {
      headers: getHeaders()
    });
    return res.json();
  },

  createGoal: async (goalData) => {
    const res = await fetch(`${API_BASE_URL}/goals`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(goalData)
    });
    return res.json();
  },

  updateGoalProgress: async (id, data) => {
    const res = await fetch(`${API_BASE_URL}/goals/${id}/progress`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    return res.json();
  },

  deleteGoal: async (id) => {
    const res = await fetch(`${API_BASE_URL}/goals/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return res.json();
  },

  // Academic Demonstrations
  getLiveEvents: async () => {
    const res = await fetch(`${API_BASE_URL}/academic/events`);
    return res.json();
  },

  inspectBuffer: async (inputString) => {
    const res = await fetch(`${API_BASE_URL}/academic/buffer-inspect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inputString })
    });
    return res.json();
  },

  getAggregationDemo: async () => {
    const res = await fetch(`${API_BASE_URL}/academic/aggregation-demo`);
    return res.json();
  },

  getSystemRuntime: async () => {
    const res = await fetch(`${API_BASE_URL}/academic/system-runtime`);
    return res.json();
  }
};
