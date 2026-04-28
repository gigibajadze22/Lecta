import React, { useState, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Keyboard, Animated
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import client from '../api/client'; 

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  // ⚡ ლამაზი შეტყობინების სთეითი
  const [alertConfig, setAlertConfig] = useState({ visible: false, message: '', type: 'error' });
  const fadeAnim = useState(new Animated.Value(0))[0];

  const showAlert = (msg, type = 'error') => {
    setAlertConfig({ visible: true, message: msg, type });
    Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    
    setTimeout(() => {
      Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => {
        setAlertConfig({ ...alertConfig, visible: false });
      });
    }, 2500);
  };

  const handleLogin = async () => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) return showAlert("გთხოვთ შეავსოთ ყველა ველი", "error");

    Keyboard.dismiss();
    setLoading(true);

    try {
      const res = await client.post('/auth/login', { 
        email: trimmedEmail, 
        password: password 
      });

      if (res.data.status === 'success') {
        const { token, user } = res.data;
        
        if (user.isVerified === false) {
          showAlert("ვერიფიკაცია საჭიროა. გადაგიყვანთ...", "success");
          client.post('/auth/resend-otp', { email: trimmedEmail }).catch(() => {});

          setTimeout(() => {
            navigation.navigate('OTP', { email: trimmedEmail });
          }, 1500);
          return; 
        }

        showAlert("ავტორიზაცია წარმატებულია!", "success");
        await Promise.all([
          AsyncStorage.setItem('userToken', token),
          AsyncStorage.setItem('userId', user.id.toString())
        ]);
        
        setTimeout(() => {
          navigation.replace('Home');
        }, 1000);
      }
    } catch (error) {
      const msg = error.response?.data?.message || "";
      
      if (error.response?.status === 403 || msg.includes("verify") || msg.includes("ვერიფიკაცია")) {
        showAlert("გადაგიყვანთ კოდის გვერდზე...", "success");
        client.post('/auth/resend-otp', { email: trimmedEmail }).catch(() => {});
        setTimeout(() => {
          navigation.navigate('OTP', { email: trimmedEmail });
        }, 1500);
      } else {
        showAlert(msg || "მონაცემები არასწორია", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.container}
    >
      {/* ⚡ Custom Alert Component */}
      {alertConfig.visible && (
        <Animated.View style={[styles.alertBox, { opacity: fadeAnim, backgroundColor: alertConfig.type === 'success' ? '#10B981' : '#EF4444' }]}>
          <Text style={styles.alertIcon}>{alertConfig.type === 'success' ? '✓' : '✕'}</Text>
          <Text style={styles.alertText}>{alertConfig.message}</Text>
        </Animated.View>
      )}

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.logo}>Lecta</Text>
          <Text style={styles.title}>ავტორიზაცია</Text>
        </View>
        
        <View style={styles.form}>
          <TextInput 
            style={styles.input} 
            placeholder="ელ-ფოსტა" 
            placeholderTextColor="#94A3B8"
            onChangeText={setEmail} 
            value={email}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <TextInput 
            style={styles.input} 
            placeholder="პაროლი" 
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
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.mainBtnText}>ავტორიზაცია</Text>}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>არ გაქვთ ანგარიში? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.linkText}>დარეგისტრირდით</Text>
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
  header: { marginBottom: 40 },
  logo: { fontSize: 48, fontWeight: '900', color: '#6366F1', textAlign: 'center', marginBottom: 10 },
  title: { fontSize: 28, fontWeight: '800', color: '#0F172A', textAlign: 'center' },
  form: { },
  input: { backgroundColor: '#F8FAFC', padding: 18, borderRadius: 20, marginBottom: 16, borderWidth: 1, borderColor: '#E2E8F0', color: '#1E293B', fontSize: 16 },
  mainBtn: { backgroundColor: '#6366F1', padding: 20, borderRadius: 20, alignItems: 'center', elevation: 4 },
  mainBtnText: { color: '#fff', fontWeight: '800', fontSize: 18 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 35 },
  footerText: { color: '#64748B', fontSize: 15 },
  linkText: { color: '#6366F1', fontSize: 15, fontWeight: '800' },
  // ⚡ Alert Styles
  alertBox: { position: 'absolute', top: 50, left: 20, right: 20, padding: 15, borderRadius: 15, flexDirection: 'row', alignItems: 'center', zIndex: 1000, elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2 },
  alertIcon: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginRight: 10 },
  alertText: { color: '#fff', fontWeight: '600', fontSize: 14, flex: 1 }
});