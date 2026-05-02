import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Modal 
} from 'react-native';
import client from '../api/client';
import { useTranslation } from 'react-i18next';

export default function ResetPasswordScreen({ route, navigation }) {
  const { t } = useTranslation();
  const { email: initialEmail } = route.params || {};
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ visible: false, message: '', isSuccess: true });

  const showAlert = (message, isSuccess) => {
    setAlertConfig({ visible: true, message, isSuccess });
    setTimeout(() => {
      setAlertConfig(prev => ({ ...prev, visible: false }));
      if (isSuccess) {
        navigation.navigate('Login'); 
      }
    }, 2000);
  };

  const handleResetPassword = async () => {
    if (!otp || !newPassword) return showAlert(t('field_required'), false);

    setLoading(true);
    try {
      const res = await client.post('/auth/reset-password', { 
        email: initialEmail, 
        otp: otp.trim(), 
        newPassword 
      });

      if (res.data.status === 'success') {
        showAlert(t('success'), true);
      }
    } catch (error) {
      const serverMsg = error.response?.data?.message;
      
      // სერვერის შეცდომების ლოკალიზაცია (ამოწმებს ინგლისურ და ქართულ ვარიაციებს)
      if (
        serverMsg === "არასწორი კოდი" || 
        serverMsg?.includes("Invalid code") ||
        serverMsg?.includes("კოდი ვადაგასულია") || 
        serverMsg?.includes("არასწორია")
      ) {
        showAlert(t('invalid_otp'), false);
      } else {
        showAlert(serverMsg || t('error'), false);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.mainTitle}>{t('new_password')}</Text>
          <Text style={styles.subTitle}>
            {t('reset_password_subtitle')} {initialEmail}
          </Text>
        </View>
        <View style={styles.form}>
          <TextInput 
            placeholder={t('enter_otp')} 
            style={styles.input} 
            keyboardType="number-pad" 
            onChangeText={setOtp} 
            placeholderTextColor="#94A3B8"
            maxLength={6}
          />
          <TextInput 
            placeholder={t('new_password')} 
            style={styles.input} 
            secureTextEntry 
            onChangeText={setNewPassword} 
            placeholderTextColor="#94A3B8"
          />
          <TouchableOpacity style={styles.button} onPress={handleResetPassword} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{t('update')}</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
      <Modal transparent visible={alertConfig.visible} animationType="fade">
          <View style={styles.modalOverlay}>
             <View style={[styles.alertBox, { borderLeftWidth: 5, borderLeftColor: alertConfig.isSuccess ? '#10B981' : '#EF4444' }]}>
               <Text style={styles.alertText}>{alertConfig.message}</Text>
             </View>
          </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scrollContainer: { flexGrow: 1, paddingHorizontal: 30, justifyContent: 'center' },
  header: { marginBottom: 40 },
  mainTitle: { fontSize: 32, fontWeight: '900', color: '#0F172A' },
  subTitle: { fontSize: 16, color: '#64748B', marginTop: 10 },
  form: { gap: 20 },
  input: { backgroundColor: '#FFFFFF', padding: 18, borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0', color: '#1E293B' },
  button: { backgroundColor: '#6366F1', padding: 18, borderRadius: 20, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.4)', justifyContent: 'center', alignItems: 'center' },
  alertBox: { backgroundColor: '#fff', padding: 25, borderRadius: 20, width: '80%', elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10 },
  alertText: { fontSize: 16, fontWeight: '700', color: '#0F172A', textAlign: 'center' }
});