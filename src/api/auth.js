import axios from 'axios';

const API_URL = 'https://i18n-backendd.onrender.com/api/auth';

export async function registerUser(userData) {
  try {
    const res = await axios.post(`${API_URL}/register`, userData);
    return res.data;
  } catch (error) {
    console.error('Register error:', error.response?.data || error.message);
    throw error;
  }
}

export async function loginUser(credentials) {
  try {
    const res = await axios.post(`${API_URL}/login`, credentials);
    return res.data;
  } catch (error) {
    console.error('Login error:', error.response?.data || error.message);
    throw error;
  }
}
