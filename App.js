import 'react-native-gesture-handler';
import 'react-native-reanimated';
import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, Alert } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { enableScreens } from 'react-native-screens';
import DrawerNavigation from './src/navigation/DrawerNavigation';
import AuthScreen from './src/screens/AuthScreen';
import { ThemeProvider } from './src/context/ThemeContext';
import { loadLanguage } from './src/i18n/i18n';
import { initDb, fetchUnsyncedViolations, updateViolationSyncStatus } from './src/services/db';
import { uploadToCloudinary } from './src/utils/uploadToCloudinary';

enableScreens();

const Stack = createNativeStackNavigator();
const BACKEND_BASE_URL = 'https://i18n-backendd.onrender.com/api';

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      await loadLanguage();
      await initDb();

      const savedLogin = await AsyncStorage.getItem('isLoggedIn');
      const userData = await AsyncStorage.getItem('user');
      const savedToken = await AsyncStorage.getItem('token');

      if (savedLogin === 'true' && userData && savedToken) {
        setIsLoggedIn(true);
        setUser(JSON.parse(userData));
        setToken(savedToken);
        await syncOfflineViolations(JSON.parse(userData), savedToken);
      }

      console.log('✅ App initialized successfully');
    } catch (err) {
      console.warn('❌ App initialization failed:', err);
      Alert.alert('Помилка', 'Не вдалося ініціалізувати додаток.');
    } finally {
      setIsReady(true);
    }
  };

  const syncOfflineViolations = async (user, token) => {
    const netState = await NetInfo.fetch();
    if (!netState.isConnected) {
      console.log('📴 No internet connection — skipping sync.');
      return;
    }

    try {
      const unsynced = await fetchUnsyncedViolations();
      if (!unsynced.length) return console.log('✅ No unsynced violations found.');

      console.log(`🔄 Found ${unsynced.length} unsynced violations.`);

      for (const violation of unsynced) {
        try {
          let photoUrl = violation.photoUri;

          if (photoUrl?.startsWith('file://')) {
            console.log(`📤 Uploading photo for violation ${violation.id}...`);
            try {
              photoUrl = await uploadToCloudinary(photoUrl);
              console.log(`✅ Photo uploaded: ${photoUrl}`);
            } catch (err) {
              console.warn(`⚠️ Cloudinary upload failed: ${err.message}`);
            }
          }

          if (!user?._id) {
            console.warn('⚠️ Cannot sync violation: user not logged in');
            continue;
          }

          const payload = {
            title: violation.title,
            description: violation.description,
            photoUrl,
            date: new Date(violation.date).toISOString(),
            latitude: violation.latitude,
            longitude: violation.longitude,
            userId: user._id,
          };

          const res = await axios.post(`${BACKEND_BASE_URL}/violations`, payload, {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (res.status >= 200 && res.status < 300) {
            await updateViolationSyncStatus(violation.id);
            console.log(`✅ Violation ${violation.id} synced successfully.`);
          }
        } catch (err) {
          console.warn(`❌ Failed to sync violation ${violation.id}: ${err.message}`);
        }
      }
    } catch (err) {
      console.warn('⚠️ Error syncing offline violations:', err.message);
    }
  };

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0033A0" />
        <Text style={{ marginTop: 10, fontSize: 16 }}>Завантаження...</Text>
      </View>
    );
  }

  return (
    <ThemeProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {isLoggedIn ? (
            <Stack.Screen name="Drawer">
              {(props) => (
                <DrawerNavigation
                  {...props}
                  onLogout={async () => {
                    await AsyncStorage.removeItem('isLoggedIn');
                    await AsyncStorage.removeItem('user');
                    await AsyncStorage.removeItem('token');
                    setIsLoggedIn(false);
                    setUser(null);
                    setToken(null);
                  }}
                />
              )}
            </Stack.Screen>
          ) : (
            <Stack.Screen name="Auth">
              {(props) => (
                <AuthScreen
                  {...props}
                  onLogin={async () => {
                    const userData = await AsyncStorage.getItem('user');
                    const savedToken = await AsyncStorage.getItem('token');
                    if (userData && savedToken) {
                      setUser(JSON.parse(userData));
                      setToken(savedToken);
                      setIsLoggedIn(true);
                      await syncOfflineViolations(JSON.parse(userData), savedToken);
                    }
                  }}
                />
              )}
            </Stack.Screen>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  );
}
