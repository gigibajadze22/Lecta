import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import client from '../api/client';
import { useTranslation } from 'react-i18next';
import { insertFolder } from '../db'; // SQLite ფუნქცია
import NetInfo from '@react-native-community/netinfo';

export default function CreateFolderScreen({ navigation, route }) {
  const { t } = useTranslation();
  const { folderId, existingName } = route.params || {};
  const [name, setName] = useState(existingName || '');

  const handleSave = async () => {
    if (!name.trim()) return Alert.alert(t('error'), t('field_required'));
    
    const folderName = name.trim();

    try {
      if (folderId) {
        // ედიტირებისას ჯერ სერვერზე ვაგზავნით
        await client.patch(`/content/folders/${folderId}`, { name: folderName });
      } else {
        // 1. ჯერ ვინახავთ ლოკალურად SQLite-ში
        // server_id არის null, სანამ სერვერიდან პასუხს არ მივიღებთ
        await insertFolder(folderName, null); 

        // 2. ვამოწმებთ ინტერნეტს
        const state = await NetInfo.fetch();
        if (state.isConnected) {
          try {
             await client.post('/content/folders', { name: folderName });
          } catch (apiError) {
             console.log("სერვერზე ვერ აიტვირთა, მაგრამ ლოკალურად შენახულია");
          }
        }
      }
      navigation.goBack();
    } catch (e) { 
      Alert.alert(t('error'), t('fetch_error')); 
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {folderId ? t('edit') : t('new_folder')}
      </Text>
      <TextInput 
        style={styles.input} 
        value={name} 
        onChangeText={setName} 
        autoFocus 
        placeholder={t('folder_name')} 
      />
      <TouchableOpacity style={styles.btn} onPress={handleSave}>
        <Text style={styles.btnText}>
          {folderId ? t('update') : t('create')}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff', justifyContent: 'center' },
  label: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  input: { borderWidth: 1, borderColor: '#E2E8F0', padding: 15, borderRadius: 12, marginBottom: 20 },
  btn: { backgroundColor: '#6366F1', padding: 15, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold' }
});