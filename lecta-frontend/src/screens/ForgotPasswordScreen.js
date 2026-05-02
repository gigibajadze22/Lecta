import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Modal 
} from 'react-native';
import client from '../api/client';
import { useTranslation } from 'react-i18next';

export default function ForgotPasswordScreen({ navigation }) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ visible: false, message: '', isSuccess: true });

  const showAlert = (message, isSuccess) => {
    setAlertConfig({ visible: true, message, isSuccess });
    setTimeout(() => {
      setAlertConfig(prev => ({ ...prev, visible: false }));
      if (isSuccess) {
        navigation.navigate('ResetPassword', { email: email.toLowerCase().trim() });
      }
    }, 2000);
  };

  const handleSendOTP = async () => {
    if (!email) return showAlert(t('field_required'), false);

    setLoading(true);
    try {
      const res = await client.post('/auth/forgot-password', { email: email.toLowerCase().trim() });
      if (res.data.status === 'success') {
        showAlert(t('otp_sent'), true);
      }
    } catch (error) {
      const serverMsg = error.response?.data?.message;

      // თუ ბექენდი აბრუნებს შეცდომას ქართულად, ჩვენ მას ვანაცვლებთ i18n გასაღებით
      if (serverMsg === "მომხმარებელი ვერ მოიძებნა" || serverMsg === "User not found") {
        showAlert(t('invalid_credentials'), false);
      } else {
        showAlert(serverMsg || t('error'), false);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← {t('cancel')}</Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.mainTitle}>{t('forgot_password')}</Text>
          <Text style={styles.subTitle}>{t('restore_password')}</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputWrapper}>
            <TextInput
              placeholder={t('email')}
              placeholderTextColor="#94A3B8"
              style={styles.input}
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={handleSendOTP} 
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{t('confirm')}</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal transparent visible={alertConfig.visible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.alertBox, !alertConfig.isSuccess && styles.alertBoxError]}>
            <View style={[styles.iconCircle, !alertConfig.isSuccess && styles.iconCircleError]}>
              <Text style={[styles.alertEmoji, !alertConfig.isSuccess && styles.alertEmojiError]}>
                {alertConfig.isSuccess ? "✓" : "✕"}
              </Text>
            </View>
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
  backButton: { position: 'absolute', top: 60, left: 20 },
  backText: { color: '#6366F1', fontWeight: '700', fontSize: 16 },
  header: { marginBottom: 40 },
  mainTitle: { fontSize: 32, fontWeight: '900', color: '#0F172A' },
  subTitle: { fontSize: 16, color: '#64748B', marginTop: 10, lineHeight: 22 },
  form: { gap: 20 },
  inputWrapper: { backgroundColor: '#FFFFFF', borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0' },
  input: { paddingVertical: 18, paddingHorizontal: 22, fontSize: 16, color: '#1E293B' },
  button: { backgroundColor: '#6366F1', paddingVertical: 18, borderRadius: 20, alignItems: 'center', elevation: 8 },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.5)', justifyContent: 'center', alignItems: 'center' },
  alertBox: { backgroundColor: '#fff', width: '80%', padding: 30, borderRadius: 35, alignItems: 'center' },
  alertBoxError: { shadowColor: '#EF4444' },
  iconCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#F0FDF4', justifyContent: 'center', alignItems: 'center', marginBottom: 20, borderWidth: 2, borderColor: '#22C55E' },
  iconCircleError: { backgroundColor: '#FEF2F2', borderColor: '#EF4444' },
  alertEmoji: { fontSize: 32, color: '#22C55E' },
  alertEmojiError: { color: '#EF4444' },
  alertText: { fontSize: 16, color: '#0F172A', textAlign: 'center', fontWeight: '600' }
});