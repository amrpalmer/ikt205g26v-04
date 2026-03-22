import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { supabase } from '@/lib/supabase';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useColorScheme,
} from 'react-native';

export default function DetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [fullscreenVisible, setFullscreenVisible] = useState(false);

  const fetchNote = async () => {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .eq('id', String(id))
      .single();

    if (error) {
      Alert.alert('Feil', error.message);
      router.back();
      return;
    }

    setTitle(data.title ?? '');
    setContent(data.content ?? '');
    setImageUrl(data.image_url ?? null);
    setLoading(false);
  };

  useEffect(() => {
    if (id) {
      fetchNote();
    }
  }, [id]);

  const onUpdate = async () => {
    Keyboard.dismiss();

    if (!title.trim() || !content.trim()) {
      Alert.alert('Feil', 'Tittel og tekst må fylles ut.');
      return;
    }

    const { error } = await supabase
      .from('notes')
      .update({
        title: title.trim(),
        content: content.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', String(id));

    if (error) {
      Alert.alert('Feil', error.message);
      return;
    }

    Alert.alert('Suksess', 'Notatet ble oppdatert.');
    router.back();
  };

  const onDelete = async () => {
    Alert.alert('Bekreft sletting', 'Vil du slette notatet?', [
      { text: 'Avbryt', style: 'cancel' },
      {
        text: 'Slett',
        style: 'destructive',
        onPress: async () => {
          const { data, error } = await supabase
            .from('notes')
            .delete()
            .eq('id', String(id))
            .select();

          if (error) {
            Alert.alert('Feil', error.message);
            return;
          }

          if (!data || data.length === 0) {
            Alert.alert('Feil', 'Notatet ble ikke slettet.');
            return;
          }

          Alert.alert('Suksess', 'Notatet ble slettet.');
          router.replace('/(tabs)');
        },
      },
    ]);
  };

  if (loading) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText testID="loader">Laster...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        showsVerticalScrollIndicator={false}
      >
        <Pressable style={styles.page} onPress={Keyboard.dismiss}>
          <ThemedText type="title">Rediger notat</ThemedText>

          <TextInput
            style={[
              styles.input,
              {
                color: isDark ? '#fff' : '#000',
                backgroundColor: isDark ? '#1c1c1e' : '#fff',
                borderColor: isDark ? '#444' : '#ccc',
              },
            ]}
            placeholder="Tittel"
            placeholderTextColor={isDark ? '#aaa' : '#666'}
            value={title}
            onChangeText={setTitle}
            returnKeyType="done"
            onSubmitEditing={Keyboard.dismiss}
          />

          <TextInput
            style={[
              styles.input,
              styles.multiline,
              {
                color: isDark ? '#fff' : '#000',
                backgroundColor: isDark ? '#1c1c1e' : '#fff',
                borderColor: isDark ? '#444' : '#ccc',
              },
            ]}
            placeholder="Skriv notatet ditt..."
            placeholderTextColor={isDark ? '#aaa' : '#666'}
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />

          {imageUrl && (
            <Pressable onPress={() => setFullscreenVisible(true)}>
              <Image
                source={{ uri: imageUrl }}
                contentFit="contain"
                style={styles.image}
              />
            </Pressable>
          )}

          <Pressable style={styles.button} onPress={onUpdate}>
            <ThemedText>Oppdater</ThemedText>
          </Pressable>

          <Pressable style={styles.deleteButton} onPress={onDelete}>
            <ThemedText>Slett</ThemedText>
          </Pressable>
        </Pressable>

        {imageUrl && (
          <Modal visible={fullscreenVisible} transparent={true}>
            <Pressable
              style={styles.modalContainer}
              onPress={() => setFullscreenVisible(false)}
            >
              <Image
                source={{ uri: imageUrl }}
                contentFit="contain"
                style={styles.fullscreenImage}
              />
            </Pressable>
          </Modal>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  page: {
    gap: 12,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 60,
    paddingBottom: 120,
    flexGrow: 1,
  },
  image: {
    width: '100%',
    height: 280,
    borderRadius: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
  },
  multiline: {
    minHeight: 220,
    textAlignVertical: 'top',
  },
  button: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  deleteButton: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenImage: {
    width: '100%',
    height: '100%',
  },
});