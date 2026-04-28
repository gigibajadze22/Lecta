import React, { useState, useLayoutEffect } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { Trash2 } from 'lucide-react-native';
import client from '../api/client';

export default function CreateNoteScreen({ route, navigation }) {
  const { folderId, note } = route.params || {};
  const isEditing = !!note;
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [loading, setLoading] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: isEditing ? 'რედაქტირება' : 'ახალი ჩანაწერი',
      headerRight: () => isEditing && (
        <TouchableOpacity onPress={handleDelete} style={{ marginRight: 15 }}>
          <Trash2 size={24} color="#EF4444" />
        </TouchableOpacity>
      ),
    });
  }, [navigation, isEditing]);

  const handleSave = async () => {
    if (!title.trim()) return Alert.alert("შეცდომა", "სათაური აუცილებელია");
    setLoading(true);
    try {
      if (isEditing) {
        await client.patch(`/content/notes/${note.id}`, { title: title.trim(), content });
      } else {
        await client.post('/content/notes', { title: title.trim(), content, folderId });
      }
      navigation.goBack();
    } catch (e) { Alert.alert("შეცდომა", "ვერ შეინახა"); }
    finally { setLoading(false); }
  };

  const handleDelete = () => {
    Alert.alert("წაშლა", "ნამდვილად გსურთ წაშლა?", [
      { text: "გაუქმება", style: "cancel" },
      { text: "წაშლა", style: "destructive", onPress: async () => {
          try {
            await client.delete(`/content/notes/${note.id}`);
            navigation.goBack();
          } catch (e) { Alert.alert("შეცდომა", "ვერ წაიშალა"); }
      }}
    ]);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <TextInput style={styles.inputTitle} placeholder="სათაური" value={title} onChangeText={setTitle} />
      <TextInput style={styles.inputContent} placeholder="ტექსტი..." multiline value={content} onChangeText={setContent} textAlignVertical="top" />
      <TouchableOpacity style={styles.btn} onPress={handleSave} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{isEditing ? 'განახლება' : 'შენახვა'}</Text>}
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