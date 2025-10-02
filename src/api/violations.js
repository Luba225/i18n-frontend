import axios from 'axios';

const API_URL = 'https://i18n-backendd.onrender.com/api/violations';

export async function getViolations(token) {
  try {
    const res = await axios.get(API_URL, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (error) {
    console.error('Get violations error:', error.response?.data || error.message);
    throw error;
  }
}

export async function createViolation(data, token) {
  try {
    const res = await axios.post(API_URL, data, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (error) {
    console.error('Create violation error:', error.response?.data || error.message);
    throw error;
  }
}
