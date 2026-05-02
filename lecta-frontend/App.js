import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// ❗️ აქ აღარ გვჭირდება useTranslation App-level-ზე
// import { useTranslation } from 'react-i18next'; 

// სქრინების იმპორტი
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

import { useTranslation } from 'react-i18next'; // ❗️ აქ ვტოვებთ მაგრამ სწორად ვიყენებთ

const Stack = createStackNavigator();

export default function App() {
  const { t } = useTranslation(); // ❗️ i18n აღარ გვჭირდება აქ

  return (
    // ❌ აქ key ამოვიღეთ
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ headerShown: false }} 
        />
        <Stack.Screen 
          name="Register" 
          component={RegisterScreen} 
          options={{ title: t('register') }} 
        />
        <Stack.Screen 
          name="OTP" 
          component={OTPScreen} 
          options={{ title: t('verification') }} 
        />
        <Stack.Screen 
          name="ForgotPassword" 
          component={ForgotPasswordScreen} 
          options={{ title: t('restore_password') }} 
        />
        <Stack.Screen 
          name="ResetPassword" 
          component={ResetPasswordScreen} 
          options={{ title: t('new_password') }} 
        />
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ headerShown: false }} 
        />
        <Stack.Screen 
          name="Profile" 
          component={ProfileScreen} 
          options={{ title: t('profile') }} 
        />
        <Stack.Screen 
          name="FolderDetails" 
          component={FolderDetailsScreen} 
          options={{ title: t('folder') }} 
        />
        <Stack.Screen 
          name="CreateFolder" 
          component={CreateFolderScreen} 
          options={{ title: t('create_folder') }} 
        />
        <Stack.Screen 
          name="CreateNote" 
          component={CreateNoteScreen} 
          options={{ title: t('create_note') }} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}