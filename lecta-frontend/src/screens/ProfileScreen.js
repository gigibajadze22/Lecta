import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, SafeAreaView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { User, Mail, Calendar, Folder, FileText, LogOut } from 'lucide-react-native';
// სწორი იმპორტი - გამოიყენე client და არა auth
import client from '../api/client'; 
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProfileScreen({ navigation }) {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      // ყურადღება: შეამოწმე ბექენდზე /api/users/me არის თუ /api/auth/me
      const res = await client.get('/users/me'); 
      setUserData(res.data.data);
    } catch (error) {
      console.log("Profile Error:", error.response?.data || error.message);
      Alert.alert("შეცდომა", "მონაცემების წამოღება ვერ მოხერხდა");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { fetchProfile(); }, []));

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    navigation.replace('Login');
  };

  if (loading) return <ActivityIndicator size="large" color="#6366F1" style={{flex:1}} />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}><User size={50} color="#6366F1" /></View>
        <Text style={styles.name}>{userData?.name || 'მომხმარებელი'}</Text>
        <Text style={styles.email}>{userData?.email}</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Folder size={24} color="#6366F1" />
          <Text style={styles.statNum}>{userData?._count?.folders || 0}</Text>
          <Text style={styles.statLabel}>ფოლდერი</Text>
        </View>
        <View style={styles.statBox}>
          <FileText size={24} color="#10B981" />
          <Text style={styles.statNum}>{userData?._count?.notes || 0}</Text>
          <Text style={styles.statLabel}>ჩანაწერი</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <LogOut size={20} color="#fff" />
        <Text style={styles.logoutText}>გასვლა</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 20 },
  header: { alignItems: 'center', marginVertical: 30 },
  avatar: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#EEF2FF', justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  name: { fontSize: 22, fontWeight: 'bold', color: '#1E293B' },
  email: { fontSize: 15, color: '#64748B' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  statBox: { backgroundColor: '#fff', width: '47%', padding: 20, borderRadius: 20, alignItems: 'center', elevation: 2 },
  statNum: { fontSize: 20, fontWeight: 'bold', marginTop: 10 },
  statLabel: { color: '#94A3B8', fontSize: 12 },
  logoutBtn: { backgroundColor: '#EF4444', padding: 15, borderRadius: 12, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  logoutText: { color: '#fff', fontWeight: 'bold', marginLeft: 10 }
});