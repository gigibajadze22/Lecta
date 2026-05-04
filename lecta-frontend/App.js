import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator, View } from 'react-native';

// 1. გამოიყენე SafeAreaProvider
import { SafeAreaProvider } from 'react-native-safe-area-context';

// სქრინების იმპორტი (იგივე რჩება)
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import OTPScreen from './src/screens/OTPScreen'; 
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import FolderDetailsScreen from './src/screens/FolderDetailsScreen';
import CreateNoteScreen from './src/screens/CreateNoteScreen';
import CreateFolderScreen from './src/screens/CreateFolderScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import ResetPasswordScreen from './src/screens/ResetPasswordScreen'; 

import { initDatabase } from './src/db';
import { useTranslation } from 'react-i18next';

const Stack = createStackNavigator();

export default function App() {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [initialRoute, setInitialRoute] = useState('Login');

  useEffect(() => {
    const checkAuth = async () => {
      try {
        initDatabase();
        const token = await AsyncStorage.getItem('userToken');
        if (token) {
          setInitialRoute('Home');
        }
      } catch (e) {
        console.log("App Initialization Error:", e);
      } finally {
        setIsLoading(false);
      }
    };
    checkAuth();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    // 2. შეფუთე მთლიანი აპი SafeAreaProvider-ით
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName={initialRoute}>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ title: t('register') }} />
          <Stack.Screen name="OTP" component={OTPScreen} options={{ title: t('verification') }} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ title: t('restore_password') }} />
          <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} options={{ title: t('new_password') }} />
          <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: t('profile') }} />
          <Stack.Screen name="FolderDetails" component={FolderDetailsScreen} options={{ title: t('folder') }} />
          <Stack.Screen name="CreateFolder" component={CreateFolderScreen} options={{ title: t('create_folder') }} />
          <Stack.Screen name="CreateNote" component={CreateNoteScreen} options={{ title: t('create_note') }} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}