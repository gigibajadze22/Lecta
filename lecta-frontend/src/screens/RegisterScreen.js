import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Keyboard, Animated 
} from 'react-native';
import client from '../api/client';
import { useTranslation } from 'react-i18next';

export default function RegisterScreen({ navigation }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  
  const [alertConfig, setAlertConfig] = useState({ visible: false, message: '', type: 'error' });
  const fadeAnim = useState(new Animated.Value(0))[0];

  const showAlert = (msg, type = 'error') => {
    setAlertConfig({ visible: true, message: msg, type });
    Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    
    setTimeout(() => {
      Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => {
        setAlertConfig(prev => ({ ...prev, visible: false }));
      });
    }, 2500);
  };

  const handleRegister = async () => {
    const { name, email, password } = formData;
    if (!name || !email || !password) return showAlert(t('field_required'), 'error');

    const trimmedEmail = email.toLowerCase().trim();
    Keyboard.dismiss();
    setLoading(true);

    try {
      const res = await client.post('/auth/register', {
        name: name.trim(),
        email: trimmedEmail,
        password
      });

      if (res.data.status === 'success') {
        showAlert(t('otp_sent'), "success");
        setTimeout(() => {
          navigation.navigate('OTP', { email: trimmedEmail });
        }, 2000);
      }
    } catch (error) {
      const serverMsg = error.response?.data?.message;

      // სერვერიდან წამოსული შეცდომების თარგმნა (მაგ: მომხმარებელი უკვე არსებობს)
      if (serverMsg === "მომხმარებელი ამ მეილით უკვე არსებობს" || serverMsg?.includes("exists")) {
        showAlert(t('user_exists'), 'error');
      } else {
        showAlert(serverMsg || t('error'), 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      {alertConfig.visible && (
        <Animated.View style={[styles.alertBox, { opacity: fadeAnim, backgroundColor: alertConfig.type === 'success' ? '#10B981' : '#EF4444' }]}>
          <Text style={styles.alertIcon}>{alertConfig.type === 'success' ? '✓' : '✕'}</Text>
          <Text style={styles.alertText}>{alertConfig.message}</Text>
        </Animated.View>
      )}

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.miniLogo}>Lecta</Text>
          <Text style={styles.title}>{t('register')}</Text>
          <Text style={styles.subtitle}>{t('register_subtitle')}</Text>
        </View>
        
        <View style={styles.form}>
          <TextInput
            placeholder={t('full_name')}
            placeholderTextColor="#94A3B8"
            style={styles.input}
            onChangeText={(val) => setFormData({ ...formData, name: val })}
            value={formData.name}
          />
          <TextInput
            placeholder={t('email')}
            placeholderTextColor="#94A3B8"
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
            onChangeText={(val) => setFormData({ ...formData, email: val })}
            value={formData.email}
          />
          <TextInput
            placeholder={t('password')}
            placeholderTextColor="#94A3B8"
            style={styles.input}
            secureTextEntry
            onChangeText={(val) => setFormData({ ...formData, password: val })}
            value={formData.password}
          />

          <TouchableOpacity 
            style={[styles.mainBtn, loading && { opacity: 0.7 }]} 
            onPress={handleRegister} 
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.mainBtnText}>{t('register')}</Text>}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>{t('have_account')} </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.linkText}>{t('login')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContainer: { flexGrow: 1, justifyContent: 'center', padding: 30 },
  header: { marginBottom: 35 },
  miniLogo: { fontSize: 28, fontWeight: '900', color: '#6366F1', textAlign: 'center', marginBottom: 10, letterSpacing: -1 },
  title: { fontSize: 32, fontWeight: '900', color: '#0F172A', textAlign: 'center' },
  subtitle: { textAlign: 'center', color: '#64748B', fontSize: 15, marginTop: 5, fontWeight: '500' },
  form: { gap: 16 },
  input: { backgroundColor: '#F8FAFC', padding: 18, borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0', color: '#1E293B', fontSize: 16 },
  mainBtn: { backgroundColor: '#6366F1', padding: 20, borderRadius: 20, alignItems: 'center', marginTop: 10, shadowColor: '#6366F1', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 5 },
  mainBtnText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  footerText: { color: '#64748B', fontSize: 15 },
  linkText: { color: '#6366F1', fontSize: 15, fontWeight: '800' },
  alertBox: { position: 'absolute', top: 50, left: 20, right: 20, padding: 15, borderRadius: 15, flexDirection: 'row', alignItems: 'center', zIndex: 1000, elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2 },
  alertIcon: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginRight: 10 },
  alertText: { color: '#fff', fontWeight: '600', fontSize: 14, flex: 1 }
});