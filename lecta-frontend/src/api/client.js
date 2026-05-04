import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const manifest = Constants.expoConfig || Constants.manifest;
const debuggerHost = manifest?.debuggerHost;
const localhost = debuggerHost ? debuggerHost.split(':').shift() : '192.168.100.5';

const client = axios.create({
  baseURL: `http://${localhost}:3000/api`,
  timeout: 5000,
  headers: { 'Content-Type': 'application/json' },
});

client.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {}
    return config;
  },
  (error) => Promise.reject(error)
);

export default client;