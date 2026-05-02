import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, SafeAreaView } from 'react-native';
import { useFocusEffect, CommonActions } from '@react-navigation/native';
import { User, Folder, FileText, LogOut } from 'lucide-react-native'; // Languages მოვაშორე
import client from '../api/client'; 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';

export default function ProfileScreen({ navigation }) {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation(); // i18n აქ აღარ გვჭირდება

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await client.get('/users/me'); 
      setUserData(res.data.data);
    } catch (error) {
      if (error.response?.status === 401) {
        handleLogout();
      } else {
        Alert.alert(t('error'), t('fetch_error'));
      }
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [])
  );

  const handleLogout = async () => {
    await AsyncStorage.removeItem('userToken');
    await AsyncStorage.removeItem('userId');
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <User size={50} color="#6366F1" />
        </View>
        <Text style={styles.name}>{userData?.name || t('user')}</Text>
        <Text style={styles.email}>{userData?.email}</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Folder size={24} color="#6366F1" />
          <Text style={styles.statNum}>{userData?._count?.folders || 0}</Text>
          <Text style={styles.statLabel}>{t('folder')}</Text>
        </View>
        <View style={styles.statBox}>
          <FileText size={24} color="#10B981" />
          <Text style={styles.statNum}>{userData?._count?.notes || 0}</Text>
          <Text style={styles.statLabel}>{t('create_note')}</Text>
        </View>
      </View>

      {/* ენის შესაცვლელი სექცია ამოღებულია */}

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <LogOut size={20} color="#fff" />
        <Text style={styles.logoutText}>{t('logout')}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 20 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { alignItems: 'center', marginVertical: 30 },
  avatar: { 
    width: 90, 
    height: 90, 
    borderRadius: 45, 
    backgroundColor: '#EEF2FF', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginBottom: 15 
  },
  name: { fontSize: 22, fontWeight: 'bold', color: '#1E293B' },
  email: { fontSize: 15, color: '#64748B' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statBox: { 
    backgroundColor: '#fff', 
    width: '47%', 
    padding: 20, 
    borderRadius: 20, 
    alignItems: 'center', 
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10
  },
  statNum: { fontSize: 20, fontWeight: 'bold', marginTop: 10 },
  statLabel: { color: '#94A3B8', fontSize: 12 },
  logoutBtn: { 
    backgroundColor: '#EF4444', 
    padding: 15, 
    borderRadius: 12, 
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginTop: 'auto' 
  },
  logoutText: { color: '#fff', fontWeight: 'bold', marginLeft: 10 }
});