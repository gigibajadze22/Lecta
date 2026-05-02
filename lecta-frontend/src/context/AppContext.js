import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const AppContext = createContext();

export const themes = {
  light: {
    background: '#FFFFFF',
    secondaryBg: '#F8FAFC',
    text: '#0F172A',
    subText: '#64748B',
    primary: '#6366F1',
    border: '#E2E8F0',
    card: '#FFFFFF',
    input: '#F8FAFC'
  },
  dark: {
    background: '#0F172A',
    secondaryBg: '#1E293B',
    text: '#F8FAFC',
    subText: '#94A3B8',
    primary: '#818CF8',
    border: '#334155',
    card: '#1E293B',
    input: '#1E293B'
  }
};

const translations = {
  en: {
    login: "Login",
    register: "Register",
    email: "Email",
    password: "Password",
    forgotPass: "Forgot Password?",
    noAccount: "Don't have an account? ",
    haveAccount: "Already have an account? ",
    fullName: "Full Name",
    createAccount: "Create account",
    welcome: "Welcome Back 👋",
    mySpace: "My Space",
    empty: "It's empty",
    logout: "Logout",
    folders: "Folders",
    notes: "Notes",
    changeTheme: "Dark Mode",
    changeLang: "Language",
    fillAll: "Please fill all fields",
    authSuccess: "Auth Successful!",
    error: "Error",
    selected: "selected",
    confirmDelete: "Delete selected items?",
    cancel: "Cancel",
    delete: "Delete"
  },
  ka: {
    login: "ავტორიზაცია",
    register: "რეგისტრაცია",
    email: "ელ-ფოსტა",
    password: "პაროლი",
    forgotPass: "დაგავიწყდათ პაროლი?",
    noAccount: "არ გაქვთ ანგარიში? ",
    haveAccount: "უკვე გაქვთ ანგარიში? ",
    fullName: "სრული სახელი",
    createAccount: "შექმენით ანგარიში",
    welcome: "გამარჯობა 👋",
    mySpace: "ჩემი სივრცე",
    empty: "ცარიელია",
    logout: "გასვლა",
    folders: "ფოლდერი",
    notes: "ჩანაწერი",
    changeTheme: "ღამის რეჟიმი",
    changeLang: "ენა",
    fillAll: "შეავსეთ ყველა ველი",
    authSuccess: "წარმატებული შესვლა!",
    error: "შეცდომა",
    selected: "მონიშნულია",
    confirmDelete: "ნამდვილად გსურთ წაშლა?",
    cancel: "გაუქმება",
    delete: "წაშლა"
  }
};

export const AppProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);
  const [locale, setLocale] = useState('en');

  useEffect(() => {
    (async () => {
      const savedTheme = await AsyncStorage.getItem('theme');
      const savedLang = await AsyncStorage.getItem('lang');
      if (savedTheme) setIsDark(savedTheme === 'dark');
      if (savedLang) setLocale(savedLang);
    })();
  }, []);

  const toggleTheme = async () => {
    setIsDark(!isDark);
    await AsyncStorage.setItem('theme', !isDark ? 'dark' : 'light');
  };

  const changeLanguage = async (lang) => {
    setLocale(lang);
    await AsyncStorage.setItem('lang', lang);
  };

  const theme = isDark ? themes.dark : themes.light;
  const t = (key) => translations[locale][key] || key;

  return (
    <AppContext.Provider value={{ theme, isDark, toggleTheme, locale, changeLanguage, t }}>
      {children}
    </AppContext.Provider>
  );
};