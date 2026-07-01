import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radius, spacing } from '../theme';

interface Props {
  uri: string | null;
  onChange: (uri: string | null) => void;
}

/** 16:9 photo picker box. Empty = camera icon + "16:9 photo"; filled = image
 *  with a replace affordance. Lets the user choose camera or library. */
export function PhotoPicker({ uri, onChange }: Props) {
  const [busy, setBusy] = useState(false);

  async function pickFromLibrary() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow photo library access to pick a photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });
    if (!result.canceled) onChange(result.assets[0].uri);
  }

  async function takePhoto() {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow camera access to take a photo.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });
    if (!result.canceled) onChange(result.assets[0].uri);
  }

  function choose() {
    if (busy) return;
    setBusy(true);
    Alert.alert(
      'Add photo',
      undefined,
      [
        { text: 'Take Photo', onPress: () => void takePhoto().finally(() => setBusy(false)) },
        { text: 'Choose from Library', onPress: () => void pickFromLibrary().finally(() => setBusy(false)) },
        { text: 'Cancel', style: 'cancel', onPress: () => setBusy(false) },
      ],
      { cancelable: true, onDismiss: () => setBusy(false) },
    );
  }

  return (
    <Pressable style={styles.box} onPress={choose}>
      {uri ? (
        <>
          <Image source={{ uri }} style={styles.image} contentFit="cover" />
          <View style={styles.editBadge}>
            <Ionicons name="pencil" size={14} color={colors.white} />
            <Text style={styles.editText}>Replace</Text>
          </View>
        </>
      ) : (
        <View style={styles.placeholder}>
          <Ionicons name="camera-outline" size={30} color={colors.textMuted} />
          <Text style={styles.placeholderText}>16:9 photo</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: { ...StyleSheet.absoluteFillObject },
  placeholder: { alignItems: 'center', gap: spacing.sm },
  placeholderText: { fontFamily: fonts.sans, fontSize: 14, color: colors.textMuted },
  editBadge: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(17,17,17,0.75)',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  editText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.white },
});
