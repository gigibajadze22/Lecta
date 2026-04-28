import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const client = axios.create({
  // შეამოწმე ipconfig-ით და აქ ჩაწერე ზუსტი მისამართი
  baseURL: 'http://192.168.100.6:3000/api', 
  timeout: 5000, // 5 წამზე მეტხანს არ ალოდინო იუზერი
  headers: {
    'Content-Type': 'application/json',
  },
});

// ტოკენის მიბმის ინტერცეპტორი
client.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      // თუ AsyncStorage-თან პრობლემაა, მაინც გაუშვი რექვესთი
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default client;