import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import client from '../api/client';

export const saveNoteOffline = async (note) => {
  try {
    const existingNotes = await AsyncStorage.getItem('offline_notes');
    const notes = existingNotes ? JSON.parse(existingNotes) : [];
    notes.push(note);
    await AsyncStorage.getItem('offline_notes', JSON.stringify(notes));
    
    // ვცდილობთ დასინქრონებას თუ ინტერნეტია
    const state = await NetInfo.fetch();
    if (state.isConnected) {
      syncNotes();
    }
  } catch (e) {
    console.error("Offline Save Error", e);
  }
};

export const syncNotes = async () => {
  const state = await NetInfo.fetch();
  if (!state.isConnected) return;

  const offlineNotes = await AsyncStorage.getItem('offline_notes');
  if (offlineNotes) {
    const notes = JSON.parse(offlineNotes);
    for (const note of notes) {
      try {
        await client.post('/content/notes', note);
        // თუ წარმატებით გაიგზავნა, წავშალოთ ოფლაინ სიიდან
      } catch (e) {
        console.log("Sync failed for one note", e);
      }
    }
    await AsyncStorage.removeItem('offline_notes');
  }
};