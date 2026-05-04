import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator, Alert } from 'react-native';
import { User, Plus, Folder, FolderPlus, Trash2, X } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import client from '../api/client';
import { useTranslation } from 'react-i18next';
import { getFolders } from '../db'; // SQLite-დან წამოღება

export default function HomeScreen({ navigation }) {
  const { t } = useTranslation();
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedFolders, setSelectedFolders] = useState([]);

  const fetchFolders = async () => {
    try {
      setLoading(true);
      
      // 1. ჯერ ვკითხულობთ SQLite-დან (Offline მხარდაჭერა)
      const localFolders = await getFolders();
      if (localFolders.length > 0) {
        setFolders(localFolders);
      }

      // 2. შემდეგ ვცდილობთ ბექენდიდან განახლებას
      const res = await client.get('/content/user-content/all');
      const freshData = res.data.data;
      setFolders(freshData);
      
    } catch (e) { 
      console.log("Fetch error (Offline mode active):", e); 
    } finally { 
      setLoading(false); 
    }
  };

  useFocusEffect(useCallback(() => { 
    fetchFolders(); 
    return () => cancelSelection();
  }, []));

  const toggleSelection = (id) => {
    setSelectedFolders(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const cancelSelection = () => {
    setIsSelectionMode(false);
    setSelectedFolders([]);
  };

  const handleLongPress = (folder) => {
    setIsSelectionMode(true);
    toggleSelection(folder.id);
  };

  const handleBulkDelete = () => {
    if (selectedFolders.length === 0) return;
    
    Alert.alert(
      t('delete'), 
      `${t('delete_confirm')} (${selectedFolders.length})`, 
      [
        { text: t('cancel'), style: "cancel" },
        { text: t('delete'), style: "destructive", onPress: async () => {
            try {
              await Promise.all(selectedFolders.map(id => client.delete(`/content/folders/${id}`)));
              cancelSelection();
              fetchFolders();
            } catch (e) {
              Alert.alert(t('error'), t('fetch_error'));
            }
        }}
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {isSelectionMode ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flex: 1 }}>
            <TouchableOpacity onPress={cancelSelection}>
              <X color="#64748B" size={28} />
            </TouchableOpacity>
            <Text style={styles.title}>{selectedFolders.length} {t('items_selected')}</Text>
            <TouchableOpacity onPress={handleBulkDelete}>
              <Trash2 color="#EF4444" size={28} />
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View>
              <Text style={styles.welcome}>{t('hello')}</Text>
              <Text style={styles.title}>{t('my_space')}</Text>
            </View>
            <TouchableOpacity style={styles.profileBtn} onPress={() => navigation.navigate('Profile')}>
              <User color="#6366F1" size={28} />
            </TouchableOpacity>
          </>
        )}
      </View>

      {loading && folders.length === 0 ? (
        <ActivityIndicator size="large" color="#6366F1" style={{marginTop: 50}} />
      ) : (
        <FlatList
          data={folders}
          numColumns={2}
          keyExtractor={item => item.id.toString()}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          ListEmptyComponent={() => (
            <View style={styles.center}>
              <FolderPlus size={60} color="#CBD5E1" />
              <Text style={{color: '#94A3B8', marginTop: 10}}>{t('empty')}</Text>
            </View>
          )}
          renderItem={({ item }) => {
            const isSelected = selectedFolders.includes(item.id);
            return (
              <TouchableOpacity 
                style={[
                  styles.card, 
                  isSelected && { borderColor: '#6366F1', borderWidth: 2, backgroundColor: '#EEF2FF' }
                ]} 
                onPress={() => isSelectionMode ? toggleSelection(item.id) : navigation.navigate('FolderDetails', { folderId: item.id, folderName: item.name })} 
                onLongPress={() => handleLongPress(item)}
              >
                {isSelectionMode && (
                  <View style={[styles.checkbox, isSelected && styles.checkboxActive]} />
                )}
                <Folder color={isSelected ? "#6366F1" : "#6366F1"} size={40} fill={isSelected ? "#6366F1" : "#6366F1"} />
                <Text style={styles.folderName} numberOfLines={1}>{item.name}</Text>
              </TouchableOpacity>
            );
          }}
        />
      )}
      
      {!isSelectionMode && (
        <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('CreateFolder')}>
          <Plus color="#fff" size={30} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 40, marginBottom: 20, height: 60, alignItems: 'center' },
  welcome: { color: '#64748B' },
  title: { fontSize: 22, fontWeight: 'bold' },
  profileBtn: { padding: 10, backgroundColor: '#fff', borderRadius: 15, elevation: 2 },
  card: { backgroundColor: '#fff', width: '48%', padding: 20, borderRadius: 25, marginBottom: 15, alignItems: 'center', elevation: 2, borderWidth: 2, borderColor: 'transparent', position: 'relative' },
  folderName: { fontWeight: 'bold', marginTop: 10, textAlign: 'center' },
  fab: { position: 'absolute', bottom: 30, right: 30, backgroundColor: '#6366F1', width: 60, height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', elevation: 5 },
  center: { alignItems: 'center', marginTop: 50 },
  checkbox: { position: 'absolute', top: 10, right: 10, width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#CBD5E1' },
  checkboxActive: { backgroundColor: '#6366F1', borderColor: '#6366F1' }
});