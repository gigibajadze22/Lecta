import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// კომპონენტების იმპორტი
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import OTPScreen from './src/screens/OTPScreen'; // <-- ეს აუცილებლად დაამატე
import HomeScreen from './src/screens/HomeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import FolderDetailsScreen from './src/screens/FolderDetailsScreen';
import CreateNoteScreen from './src/screens/CreateNoteScreen';
import CreateFolderScreen from './src/screens/CreateFolderScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        {/* ავტორიზაცია */}
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ headerShown: false }} 
        />
        <Stack.Screen 
          name="Register" 
          component={RegisterScreen} 
          options={{ title: 'რეგისტრაცია' }}
        />
        <Stack.Screen 
          name="OTP" 
          component={OTPScreen} 
          options={{ title: 'ვერიფიკაცია' }}
        />
        <Stack.Screen 
          name="ForgotPassword" 
          component={ForgotPasswordScreen} 
          options={{ title: 'პაროლის აღდგენა' }}
        />

        {/* მთავარი აპლიკაცია */}
        <Stack.Screen 
          name="Home" 
          component={HomeScreen} 
          options={{ headerShown: false }} 
        />
        <Stack.Screen 
          name="Profile" 
          component={ProfileScreen} 
          options={{ title: 'პროფილი' }}
        />
        <Stack.Screen 
          name="FolderDetails" 
          component={FolderDetailsScreen} 
          options={{ title: 'ფოლდერი' }}
        />
        <Stack.Screen 
          name="CreateFolder" 
          component={CreateFolderScreen} 
          options={{ title: 'ფოლდერის შექმნა' }}
        />
        <Stack.Screen 
          name="CreateNote" 
          component={CreateNoteScreen} 
          options={{ title: 'ჩანაწერის შექმნა' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}