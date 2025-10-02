import AsyncStorage from '@react-native-async-storage/async-storage';

const VIOLATIONS_KEY = 'violations';

export const initDb = async () => {
  const existing = await AsyncStorage.getItem(VIOLATIONS_KEY);
  if (!existing) {
    await AsyncStorage.setItem(VIOLATIONS_KEY, JSON.stringify([]));
  }
};

export const insertViolation = async (title, description, photoUri, date, latitude, longitude) => {
  const existing = await AsyncStorage.getItem(VIOLATIONS_KEY);
  const violations = existing ? JSON.parse(existing) : [];

  const newViolation = {
    id: Date.now().toString(),
    title,
    description,
    photoUri,
    date,
    latitude,
    longitude,
    isSynced: false,
  };

  violations.push(newViolation);
  await AsyncStorage.setItem(VIOLATIONS_KEY, JSON.stringify(violations));
  return newViolation;
};

export const fetchViolations = async () => {
  const existing = await AsyncStorage.getItem(VIOLATIONS_KEY);
  return existing ? JSON.parse(existing) : [];
};

export const fetchUnsyncedViolations = async () => {
  const violations = await fetchViolations();
  return violations.filter(v => !v.isSynced);
};

export const updateViolationSyncStatus = async (id) => {
  const violations = await fetchViolations();
  const updated = violations.map(v => (v.id === id ? { ...v, isSynced: true } : v));
  await AsyncStorage.setItem(VIOLATIONS_KEY, JSON.stringify(updated));
};

export const deleteViolation = async (id) => {
  const violations = await fetchViolations();
  const updated = violations.filter(v => v.id !== id);
  await AsyncStorage.setItem(VIOLATIONS_KEY, JSON.stringify(updated));
};
