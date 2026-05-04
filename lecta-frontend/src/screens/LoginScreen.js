import React, { useState, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Keyboard, Animated
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import client from '../api/client'; 
import { useTranslation } from 'react-i18next';

export default function LoginScreen({ navigation }) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialChecking, setInitialChecking] = useState(true);
  
  const [alertConfig, setAlertConfig] = useState({ visible: false, message: '', type: 'error' });
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    const checkToken = async () => {
      const token = await AsyncStorage.getItem('userToken');
      if (token) {
        navigation.replace('Home');
      } else {
        setInitialChecking(false);
      }
    };
    const unsubscribe = navigation.addListener('focus', checkToken);
    checkToken();
    return unsubscribe;
  }, [navigation]);

  const showAlert = (msg, type = 'error') => {
    setAlertConfig({ visible: true, message: msg, type });
    Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    setTimeout(() => {
      Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => {
        setAlertConfig(prev => ({ ...prev, visible: false }));
      });
    }, 2500);
  };

  const handleLogin = async () => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) return showAlert(t('field_required'), "error");

    Keyboard.dismiss();
    setLoading(true);

    try {
      const res = await client.post('/auth/login', { email: trimmedEmail, password });
      if (res.data.status === 'success') {
        const { token, user } = res.data;
        if (user.isVerified === false) {
          showAlert(t('verification') + "...", "success");
          client.post('/auth/resend-otp', { email: trimmedEmail }).catch(() => {});
          setTimeout(() => navigation.navigate('OTP', { email: trimmedEmail }), 1500);
          return; 
        }
        showAlert(t('success'), "success");
        
        // --- შენახვა ლოკალურად ოფლაინ რეჟიმისთვის ---
        await AsyncStorage.setItem('userToken', token);
        await AsyncStorage.setItem('userId', user.id.toString());
        await AsyncStorage.setItem('userName', user.name); // დამატებითი ინფორმაცია ოფლაინისთვის
        
        setTimeout(() => navigation.replace('Home'), 1000);
      }
    } catch (error) {
      const serverMsg = error.response?.data?.message;

      if (
        error.response?.status === 401 || 
        serverMsg === "მომხმარებელი ვერ მოიძებნა" || 
        serverMsg === "არასწორი პაროლი" ||
        serverMsg?.includes("Invalid credentials") ||
        serverMsg?.includes("not found")
      ) {
        showAlert(t('invalid_credentials'), "error");
      } else if (error.response?.status === 403) {
        showAlert(t('verification') + "...", "success");
        client.post('/auth/resend-otp', { email: trimmedEmail }).catch(() => {});
        setTimeout(() => navigation.navigate('OTP', { email: trimmedEmail }), 1500);
      } else {
        showAlert(serverMsg || t('error'), "error");
      }
    } finally {
      setLoading(false);
    }
  };

  if (initialChecking) return <View style={[styles.container, {justifyContent: 'center'}]}><ActivityIndicator size="large" color="#6366F1" /></View>;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      {alertConfig.visible && (
        <Animated.View style={[styles.alertBox, { opacity: fadeAnim, backgroundColor: alertConfig.type === 'success' ? '#10B981' : '#EF4444' }]}>
          <Text style={styles.alertIcon}>{alertConfig.type === 'success' ? '✓' : '✕'}</Text>
          <Text style={styles.alertText}>{alertConfig.message}</Text>
        </Animated.View>
      )}
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.logo}>Lecta</Text>
          <Text style={styles.title}>{t('login')}</Text>
        </View>
        <TextInput 
          style={styles.input} 
          placeholder={t('email')} 
          placeholderTextColor="#94A3B8" 
          onChangeText={setEmail} 
          value={email} 
          autoCapitalize="none" 
          keyboardType="email-address" 
        />
        <TextInput 
          style={styles.input} 
          placeholder={t('password')} 
          placeholderTextColor="#94A3B8" 
          secureTextEntry 
          onChangeText={setPassword} 
          value={password} 
        />
        <TouchableOpacity 
          style={[styles.mainBtn, loading && { opacity: 0.7 }]} 
          onPress={handleLogin} 
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.mainBtnText}>{t('login')}</Text>}
        </TouchableOpacity>
        <TouchableOpacity style={styles.forgotPassBtn} onPress={() => navigation.navigate('ForgotPassword')}>
          <Text style={styles.forgotPassText}>{t('forgot_password')}</Text>
        </TouchableOpacity>
        <View style={styles.footer}>
          <Text style={styles.footerText}>{t('no_account')} </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.linkText}>{t('register')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContainer: { flexGrow: 1, justifyContent: 'center', padding: 30 },
  header: { marginBottom: 40 },
  logo: { fontSize: 48, fontWeight: '900', color: '#6366F1', textAlign: 'center', marginBottom: 10 },
  title: { fontSize: 28, fontWeight: '800', color: '#0F172A', textAlign: 'center' },
  input: { backgroundColor: '#F8FAFC', padding: 18, borderRadius: 20, marginBottom: 16, borderWidth: 1, borderColor: '#E2E8F0', color: '#1E293B', fontSize: 16 },
  mainBtn: { backgroundColor: '#6366F1', padding: 20, borderRadius: 20, alignItems: 'center', elevation: 4 },
  mainBtnText: { color: '#fff', fontWeight: '800', fontSize: 18 },
  forgotPassBtn: { marginTop: 15, alignItems: 'center' },
  forgotPassText: { color: '#6366F1', fontSize: 15, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 35 },
  footerText: { color: '#64748B', fontSize: 15 },
  linkText: { color: '#6366F1', fontSize: 15, fontWeight: '800' },
  alertBox: { position: 'absolute', top: 50, left: 20, right: 20, padding: 15, borderRadius: 15, flexDirection: 'row', alignItems: 'center', zIndex: 1000, elevation: 10 },
  alertIcon: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginRight: 10 },
  alertText: { color: '#fff', fontWeight: '600', fontSize: 14, flex: 1 }
});