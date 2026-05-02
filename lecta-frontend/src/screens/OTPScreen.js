import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform 
} from 'react-native';
import client from '../api/client';
import { useTranslation } from 'react-i18next';

export default function OTPScreen({ route, navigation }) {
  const { t } = useTranslation();
  const { email } = route.params || { email: '' };
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (otp.length < 6) return Alert.alert(t('error'), t('enter_otp'));

    setLoading(true);
    try {
      const res = await client.post('/auth/verify-otp', { 
        email: email.toLowerCase().trim(), 
        otp: otp.trim() 
      });

      if (res.data.status === 'success') {
        Alert.alert(t('success'), t('success'), [
          { text: t('login_btn'), onPress: () => navigation.navigate('Login') }
        ]);
      }
    } catch (error) {
      const serverMsg = error.response?.data?.message;
      
      // სერვერიდან წამოსული შეცდომების თარგმნა
      if (serverMsg === "არასწორი კოდი" || serverMsg === "Invalid code") {
        Alert.alert(t('error'), t('invalid_otp'));
      } else {
        Alert.alert(t('error'), serverMsg || t('error'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{t('verification')}</Text>
        <Text style={styles.subtitle}>
          {t('otp_sent')}{"\n"}
          <Text style={styles.emailText}>{email}</Text>
        </Text>
        
        <TextInput
          style={styles.input}
          placeholder="000000"
          keyboardType="number-pad"
          maxLength={6}
          value={otp}
          onChangeText={setOtp}
        />

        <TouchableOpacity 
          style={[styles.button, loading && { opacity: 0.7 }]} 
          onPress={handleVerify} 
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{t('confirm')}</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>{t('change_email')}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { flex: 1, justifyContent: 'center', padding: 30 },
  title: { fontSize: 32, fontWeight: '900', color: '#0F172A', textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#64748B', textAlign: 'center', marginTop: 10, marginBottom: 30, lineHeight: 22 },
  emailText: { color: '#0F172A', fontWeight: '700' },
  input: { backgroundColor: '#fff', padding: 20, borderRadius: 25, fontSize: 28, textAlign: 'center', letterSpacing: 8, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 25, color: '#6366F1', fontWeight: '800' },
  button: { backgroundColor: '#6366F1', padding: 18, borderRadius: 20, alignItems: 'center', elevation: 4 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  backButton: { marginTop: 25 },
  backButtonText: { color: '#6366F1', textAlign: 'center', fontWeight: '600' }
});