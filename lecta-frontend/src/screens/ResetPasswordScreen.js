import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Modal 
} from 'react-native';
import client from '../api/client';

export default function ResetPasswordScreen({ route, navigation }) {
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
    if (!otp || !newPassword) return showAlert('შეავსეთ ყველა ველი', false);

    setLoading(true);
    try {
      const res = await client.post('/auth/reset-password', { 
        email: initialEmail, 
        otp: otp.trim(), 
        newPassword 
      });

      if (res.data.status === 'success') {
        showAlert('პაროლი წარმატებით შეიცვალა!', true);
      }
    } catch (error) {
      showAlert(error.response?.data?.message || 'კოდი არასწორია', false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.mainTitle}>ახალი პაროლი</Text>
          <Text style={styles.subTitle}>შეიყვანეთ კოდი და ახალი პაროლი {initialEmail}</Text>
        </View>
        <View style={styles.form}>
          <TextInput placeholder="6-ნიშნა კოდი" style={styles.input} keyboardType="number-pad" onChangeText={setOtp} />
          <TextInput placeholder="ახალი პაროლი" style={styles.input} secureTextEntry onChangeText={setNewPassword} />
          <TouchableOpacity style={styles.button} onPress={handleResetPassword} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>განახლება</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
      <Modal transparent visible={alertConfig.visible}>
         <View style={styles.modalOverlay}>
            <View style={styles.alertBox}><Text style={styles.alertText}>{alertConfig.message}</Text></View>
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
  subTitle: { fontSize: 16, color: '#64748B' },
  form: { gap: 20 },
  input: { backgroundColor: '#FFFFFF', padding: 18, borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0' },
  button: { backgroundColor: '#6366F1', padding: 18, borderRadius: 20, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  alertBox: { backgroundColor: '#fff', padding: 30, borderRadius: 20 },
  alertText: { fontSize: 16, fontWeight: '700' }
});