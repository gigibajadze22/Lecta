import React, { useState, useLayoutEffect } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { Trash2 } from 'lucide-react-native';
import client from '../api/client';
import { useTranslation } from 'react-i18next';
import { insertNote, updateNote, deleteNote } from '../db';
import NetInfo from '@react-native-community/netinfo';

export default function CreateNoteScreen({ route, navigation }) {
  const { t } = useTranslation();
  const { folderId, note } = route.params || {};
  const isEditing = !!note;
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [loading, setLoading] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: isEditing ? t('edit') : t('new_note'),
      headerRight: () => isEditing && (
        <TouchableOpacity onPress={handleDelete} style={{ marginRight: 15 }}>
          <Trash2 size={24} color="#EF4444" />
        </TouchableOpacity>
      ),
    });
  }, [navigation, isEditing, t]);

  const handleSave = async () => {
    if (!title.trim()) return Alert.alert(t('error'), t('field_required'));
    setLoading(true);
    
    const noteTitle = title.trim();
    const noteContent = content;

    try {
      if (isEditing) {
        await updateNote(note.id, noteTitle, noteContent);
        await client.patch(`/content/notes/${note.id}`, { title: noteTitle, content: noteContent });
      } else {
        await insertNote(folderId, noteTitle, noteContent);

        const state = await NetInfo.fetch();
        if (state.isConnected) {
          try {
            await client.post('/content/notes', { title: noteTitle, content: noteContent, folderId });
          } catch (apiError) {
            console.log("Sync failed, saved only on device");
          }
        }
      }
      navigation.goBack();
    } catch (e) { 
      Alert.alert(t('error'), t('fetch_error')); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleDelete = () => {
    Alert.alert(t('delete'), t('delete_confirm'), [
      { text: t('cancel'), style: "cancel" },
      { 
        text: t('delete'), 
        style: "destructive", 
        onPress: async () => {
          try {
            await deleteNote(note.id);
            await client.delete(`/content/notes/${note.id}`);
            navigation.goBack();
          } catch (e) { 
            Alert.alert(t('error'), t('fetch_error')); 
          }
        }
      }
    ]);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <TextInput style={styles.inputTitle} placeholder={t('title')} value={title} onChangeText={setTitle} />
      <TextInput style={styles.inputContent} placeholder={t('text_placeholder')} multiline value={content} onChangeText={setContent} textAlignVertical="top" />
      <TouchableOpacity style={styles.btn} onPress={handleSave} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{isEditing ? t('update') : t('save')}</Text>}
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  inputTitle: { fontSize: 24, fontWeight: 'bold', borderBottomWidth: 1, borderColor: '#E2E8F0', marginBottom: 15, padding: 10 },
  inputContent: { flex: 1, fontSize: 18, padding: 10 },
  btn: { backgroundColor: '#6366F1', padding: 18, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});