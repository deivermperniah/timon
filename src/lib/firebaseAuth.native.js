// iOS / Android: la sesión se guarda en AsyncStorage para no pedir login cada vez.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';

export const createAuth = (app) =>
  initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
