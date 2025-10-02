import * as FileSystem from 'expo-file-system/legacy';
import axios from 'axios';

const CLOUDINARY_URL = 'https://api.cloudinary.com/v1_1/dxrdc27dv/upload';
const UPLOAD_PRESET = 'Violations';

export const uploadToCloudinary = async (fileUri) => {
  try {
    const base64 = await FileSystem.readAsStringAsync(fileUri, { encoding: FileSystem.EncodingType.Base64 });

    const formData = new FormData();
    formData.append('file', `data:image/jpeg;base64,${base64}`);
    formData.append('upload_preset', UPLOAD_PRESET);

    const res = await axios.post(CLOUDINARY_URL, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return res.data.secure_url;
  } catch (err) {
    console.error('❌ Cloudinary Upload Error:', err.message);
    throw new Error('Не вдалося завантажити фото на Cloudinary');
  }
};
