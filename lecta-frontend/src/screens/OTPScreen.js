import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform 
} from 'react-native';
import client from '../api/client';

export default function OTPScreen({ route, navigation }) {
  const { email } = route.params || { email: '' };
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (otp.length < 6) return Alert.alert('შეცდომა', 'შეიყვანეთ 6-ნიშნა კოდი');

    setLoading(true);
    try {
      // ენდპოინტი: /auth/verify-otp (დარწმუნდი რომ ბექენდშიც ასეა)
      const res = await client.post('/auth/verify-otp', { 
        email: email.toLowerCase().trim(), 
        otp: otp.trim() 
      });

      if (res.data.status === 'success') {
        Alert.alert('წარმატება', 'იმეილი დადასტურებულია!', [
          { text: 'შესვლა', onPress: () => navigation.navigate('Login') }
        ]);
      }
    } catch (error) {
      Alert.alert('შეცდომა', error.response?.data?.message || 'არასწორი კოდი');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>ვერიფიკაცია</Text>
        <Text style={styles.subtitle}>კოდი გაიგზავნა მეილზე:{"\n"}<Text style={styles.emailText}>{email}</Text></Text>
        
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
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>დადასტურება</Text>}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>მეილის შეცვლა</Text>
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