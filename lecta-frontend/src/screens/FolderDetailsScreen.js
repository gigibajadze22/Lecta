import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Plus, FileText } from 'lucide-react-native';
import client from '../api/client';

export default function FolderDetailsScreen({ route, navigation }) {
  const { folderId, folderName } = route.params;
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const res = await client.get(`/content/user-content/all`); 
      const currentFolder = res.data.data.find(f => f.id === folderId);
      setNotes(currentFolder?.notes || []);
    } catch (e) { console.log(e); } 
    finally { setLoading(false); }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchNotes);
    return unsubscribe;
  }, [navigation]);

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color="#6366F1" style={{marginTop: 50}} />
      ) : (
        <FlatList
          data={notes}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.noteCard}
              onPress={() => navigation.navigate('CreateNote', { note: item })} // რედაქტირება
            >
              <FileText color="#6366F1" size={24} />
              <View style={styles.noteInfo}>
                <Text style={styles.noteTitle}>{item.title}</Text>
                <Text style={styles.noteDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => navigation.navigate('CreateNote', { folderId: folderId })} // ახალი
      >
        <Plus color="#fff" size={30} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 20 },
  noteCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 15, marginBottom: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  noteInfo: { marginLeft: 15 },
  noteTitle: { fontSize: 16, fontWeight: '600', color: '#1E293B' },
  noteDate: { fontSize: 12, color: '#94A3B8', marginTop: 4 },
  fab: { position: 'absolute', bottom: 30, right: 30, backgroundColor: '#6366F1', width: 65, height: 65, borderRadius: 33, justifyContent: 'center', alignItems: 'center', elevation: 5 }
});