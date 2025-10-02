import axios from 'axios';

const API_URL = 'https://i18n-backendd.onrender.com/api/users';

export async function getUsers(token) {
  try {
    const res = await axios.get(API_URL, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.data;
  } catch (error) {
    console.error('Get users error:', error.response?.data || error.message);
    throw error;
  }
}
