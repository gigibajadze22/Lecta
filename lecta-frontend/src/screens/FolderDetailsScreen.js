import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Modal, TextInput } from 'react-native';
import { Plus, FileText, CheckCircle2, Circle, Sparkles, BrainCircuit, X, Trash2, Edit3 } from 'lucide-react-native';
import client from '../api/client';
import { useTranslation } from 'react-i18next';
import { getNotesByFolder } from '../db'; // SQLite ფუნქცია

export default function FolderDetailsScreen({ route, navigation }) {
  const { t } = useTranslation();
  const { folderId, folderName: initialFolderName } = route.params;
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentFolderName, setCurrentFolderName] = useState(initialFolderName);
  
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [newFolderName, setNewFolderName] = useState(initialFolderName);

  const [selectedNotes, setSelectedNotes] = useState([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const fetchNotes = async () => {
    try {
      setLoading(true);

      // 1. ჯერ ვამოწმებთ ლოკალურ ბაზას
      const localNotes = await getNotesByFolder(folderId);
      if (localNotes.length > 0) {
        setNotes(localNotes);
      }

      // 2. შემდეგ ვცდილობთ ბექენდიდან წამოღებას
      const res = await client.get(`/content/user-content/all`); 
      const currentFolder = res.data.data.find(f => f.id === folderId);
      
      if (currentFolder) {
        setNotes(currentFolder.notes || []);
        setCurrentFolderName(currentFolder.name);
        setNewFolderName(currentFolder.name);
      }
    } catch (e) { 
      console.log("Fetch Notes Error (Offline mode active):", e); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchNotes);
    return unsubscribe;
  }, [navigation]);

  const handleUpdateFolderName = async () => {
    if (!newFolderName.trim()) {
      Alert.alert(t('error'), t('field_required'));
      return;
    }
    
    try {
      const response = await client.patch(`/content/folders/${folderId}`, { 
        name: newFolderName.trim() 
      });

      if (response.data) {
        setCurrentFolderName(newFolderName.trim());
        setIsEditModalVisible(false);
        Alert.alert(t('success'), t('success'));
      }
    } catch (e) {
      Alert.alert(t('error'), t('fetch_error'));
    }
  };

  const handleDeleteNotes = async () => {
    if (selectedNotes.length === 0) return;

    Alert.alert(
      t('delete'),
      `${t('delete_confirm')} (${selectedNotes.length})`,
      [
        { text: t('cancel'), style: "cancel" },
        { 
          text: t('delete'), 
          style: "destructive", 
          onPress: async () => {
            try {
              await Promise.all(selectedNotes.map(id => client.delete(`/content/notes/${id}`)));
              setIsSelectionMode(false);
              setSelectedNotes([]);
              fetchNotes();
              Alert.alert(t('success'), t('success'));
            } catch (e) {
              Alert.alert(t('error'), t('fetch_error'));
            }
          } 
        }
      ]
    );
  };

  const toggleSelectNote = (id) => {
    if (selectedNotes.includes(id)) {
      const nextSelected = selectedNotes.filter(noteId => noteId !== id);
      setSelectedNotes(nextSelected);
      if (nextSelected.length === 0) setIsSelectionMode(false);
    } else {
      setSelectedNotes([...selectedNotes, id]);
    }
  };

  const handleLongPress = (id) => {
    setIsSelectionMode(true);
    toggleSelectNote(id);
  };

  const handlePress = (item) => {
    if (isSelectionMode) {
      toggleSelectNote(item.id);
    } else {
      navigation.navigate('CreateNote', { note: item });
    }
  };

  const handleAiAction = async (type) => {
    if (selectedNotes.length === 0) return;
    setAiLoading(true);
    try {
      await client.post('/content/ai/process', {
        noteIds: selectedNotes,
        actionType: type,
        folderId: folderId
      });
      Alert.alert(t('success'), t('success'));
      setIsSelectionMode(false);
      setSelectedNotes([]);
      fetchNotes();
    } catch (e) {
      Alert.alert(t('error'), t('fetch_error'));
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={{flex: 1}}>
          <Text style={styles.folderTitle} numberOfLines={1}>{currentFolderName}</Text>
        </View>
        {!isSelectionMode && (
          <TouchableOpacity onPress={() => setIsEditModalVisible(true)} style={styles.editBtn}>
            <Edit3 color="#6366F1" size={22} />
          </TouchableOpacity>
        )}
      </View>

      <Modal visible={isEditModalVisible} transparent animationType="fade" onRequestClose={() => setIsEditModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.editModal}>
            <Text style={styles.modalTitle}>{t('edit')}</Text>
            <TextInput 
              style={styles.input} 
              value={newFolderName} 
              onChangeText={setNewFolderName}
              placeholder={t('folder_name')}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity onPress={() => setIsEditModalVisible(false)} style={[styles.mBtn, {backgroundColor: '#F1F5F9'}]}>
                <Text style={{color: '#64748B', fontWeight: '600'}}>{t('cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleUpdateFolderName} style={[styles.mBtn, {backgroundColor: '#6366F1'}]}>
                <Text style={{color: '#fff', fontWeight: '600'}}>{t('save')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={aiLoading} transparent={false} animationType="slide">
        <View style={styles.adContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.adText}>{t('ai_processing')}</Text>
          <View style={styles.adPlaceholder}>
            <Text style={{color: '#94A3B8'}}>Ad Placeholder</Text>
          </View>
        </View>
      </Modal>

      {loading && notes.length === 0 ? (
        <ActivityIndicator size="large" color="#6366F1" style={{marginTop: 50}} />
      ) : (
        <FlatList
          data={notes}
          keyExtractor={item => item.id.toString()}
          renderItem={({ item }) => {
            const isSelected = selectedNotes.includes(item.id);
            return (
              <TouchableOpacity 
                style={[styles.noteCard, isSelected && styles.selectedCard]}
                onPress={() => handlePress(item)}
                onLongPress={() => handleLongPress(item.id)}
              >
                {isSelectionMode ? (
                  isSelected ? <CheckCircle2 color="#6366F1" size={24} /> : <Circle color="#94A3B8" size={24} />
                ) : (
                  <FileText color="#6366F1" size={24} />
                )}
                
                <View style={styles.noteInfo}>
                  <Text style={styles.noteTitle}>{item.title}</Text>
                  <Text style={styles.noteDate}>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Just now'}</Text>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}

      {isSelectionMode && (
        <View style={styles.aiPanel}>
          <TouchableOpacity style={styles.aiBtn} onPress={() => handleAiAction('format')}>
            <Sparkles color="#6366F1" size={24} />
            <Text style={styles.aiBtnText}>{t('format')}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.aiBtn} onPress={() => handleAiAction('quiz')}>
            <BrainCircuit color="#6366F1" size={24} />
            <Text style={styles.aiBtnText}>{t('quiz')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.aiBtn} onPress={handleDeleteNotes}>
            <Trash2 color="#EF4444" size={24} />
            <Text style={[styles.aiBtnText, {color: '#EF4444'}]}>{t('delete')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.aiBtn} onPress={() => {setIsSelectionMode(false); setSelectedNotes([]);}}>
            <X color="#64748B" size={24} />
            <Text style={[styles.aiBtnText, {color: '#64748B'}]}>{t('cancel')}</Text>
          </TouchableOpacity>
        </View>
      )}

      {!isSelectionMode && (
        <TouchableOpacity 
          style={styles.fab} 
          onPress={() => navigation.navigate('CreateNote', { folderId: folderId })}
        >
          <Plus color="#fff" size={30} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 20 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, marginTop: 40 },
  folderTitle: { fontSize: 24, fontWeight: 'bold', color: '#1E293B' },
  editBtn: { padding: 10, backgroundColor: '#fff', borderRadius: 12, marginLeft: 10, elevation: 3 },
  noteCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 15, marginBottom: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  selectedCard: { borderColor: '#6366F1', backgroundColor: '#EEF2FF' },
  noteInfo: { marginLeft: 15 },
  noteTitle: { fontSize: 16, fontWeight: '600', color: '#1E293B' },
  noteDate: { fontSize: 12, color: '#94A3B8', marginTop: 4 },
  fab: { position: 'absolute', bottom: 30, right: 30, backgroundColor: '#6366F1', width: 65, height: 65, borderRadius: 33, justifyContent: 'center', alignItems: 'center', elevation: 5 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  editModal: { backgroundColor: '#fff', width: '85%', padding: 25, borderRadius: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  input: { backgroundColor: '#F8FAFC', padding: 15, borderRadius: 12, marginBottom: 20, borderWidth: 1, borderColor: '#E2E8F0' },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end' },
  mBtn: { paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12, marginLeft: 10 },
  aiPanel: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 20, borderTopWidth: 1, borderTopColor: '#E2E8F0', elevation: 20 },
  aiBtn: { alignItems: 'center' },
  aiBtnText: { fontSize: 11, color: '#6366F1', marginTop: 5, fontWeight: 'bold' },
  adContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  adText: { fontSize: 18, fontWeight: 'bold', marginTop: 20 },
  adPlaceholder: { width: '90%', height: 300, backgroundColor: '#F1F5F9', marginTop: 40, borderRadius: 15, justifyContent: 'center', alignItems: 'center' }
});