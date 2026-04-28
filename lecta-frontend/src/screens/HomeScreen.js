import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator, Alert } from 'react-native';
import { User, Plus, Folder, FolderPlus } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import client from '../api/client';

export default function HomeScreen({ navigation }) {
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFolders = async () => {
    try {
      setLoading(true);
      const res = await client.get('/content/user-content/all');
      setFolders(res.data.data);
    } catch (e) { console.log(e); }
    finally { setLoading(false); }
  };

  useFocusEffect(useCallback(() => { fetchFolders(); }, []));

  const handleLongPress = (folder) => {
    Alert.alert(folder.name, "აირჩიეთ მოქმედება", [
      { text: "📝 რედაქტირება", onPress: () => navigation.navigate('CreateFolder', { folderId: folder.id, existingName: folder.name }) },
      { text: "🗑️ წაშლა", style: "destructive", onPress: () => confirmDelete(folder.id) },
      { text: "გაუქმება", style: "cancel" }
    ]);
  };

  const confirmDelete = async (id) => {
    try {
      await client.delete(`/content/folders/${id}`);
      fetchFolders();
    } catch (e) { Alert.alert("შეცდომა", "წაშლა ვერ მოხერხდა"); }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View><Text style={styles.welcome}>გამარჯობა 👋</Text><Text style={styles.title}>ჩემი სივრცე</Text></View>
        <TouchableOpacity style={styles.profileBtn} onPress={() => navigation.navigate('Profile')}><User color="#6366F1" size={28} /></TouchableOpacity>
      </View>

      {loading ? <ActivityIndicator size="large" color="#6366F1" style={{marginTop: 50}} /> : (
        <FlatList
          data={folders}
          numColumns={2}
          keyExtractor={item => item.id}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          ListEmptyComponent={() => (
            <View style={styles.center}><FolderPlus size={60} color="#CBD5E1" /><Text style={{color: '#94A3B8'}}>ცარიელია</Text></View>
          )}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('FolderDetails', { folderId: item.id, folderName: item.name })} onLongPress={() => handleLongPress(item)}>
              <Folder color="#6366F1" size={40} fill="#6366F1" />
              <Text style={styles.folderName}>{item.name}</Text>
            </TouchableOpacity>
          )}
        />
      )}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('CreateFolder')}><Plus color="#fff" size={30} /></TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 40, marginBottom: 20 },
  welcome: { color: '#64748B' },
  title: { fontSize: 26, fontWeight: 'bold' },
  profileBtn: { padding: 10, backgroundColor: '#fff', borderRadius: 15, elevation: 2 },
  card: { backgroundColor: '#fff', width: '48%', padding: 20, borderRadius: 25, marginBottom: 15, alignItems: 'center', elevation: 2 },
  folderName: { fontWeight: 'bold', marginTop: 10 },
  fab: { position: 'absolute', bottom: 30, right: 30, backgroundColor: '#6366F1', width: 60, height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', elevation: 5 },
  center: { alignItems: 'center', marginTop: 50 }
});