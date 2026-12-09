/**
 * Image handling utility for NMC Civic Portal Mobile App.
 * Uses expo-image-picker for native camera and gallery integration.
 * Encodes photos to base64 DataURL compatible with backend API.
 */
import * as ImagePicker from 'expo-image-picker'
import { Alert, Platform } from 'react-native'

export async function pickImageFromGallery() {
  try {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Gallery permission is needed to select a photo.')
        return null
      }
    }

    const mediaTypes = ImagePicker.MediaTypeOptions?.Images || ['images']
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
      base64: true,
    })

    if (!result.canceled && result.assets && result.assets[0]) {
      const asset = result.assets[0]
      if (asset.base64) {
        return `data:image/jpeg;base64,${asset.base64}`
      }
      return asset.uri
    }
    return null
  } catch (err) {
    console.warn('Gallery picker error:', err)
    Alert.alert('Notice', 'Could not open photo gallery. Please choose a sample photo or enter a photo URL.')
    return null
  }
}

export async function takePhotoWithCamera() {
  try {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestCameraPermissionsAsync()
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Camera permission is needed to take a live photo.')
        return null
      }
    }

    const mediaTypes = ImagePicker.MediaTypeOptions?.Images || ['images']
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
      base64: true,
    })

    if (!result.canceled && result.assets && result.assets[0]) {
      const asset = result.assets[0]
      if (asset.base64) {
        return `data:image/jpeg;base64,${asset.base64}`
      }
      return asset.uri
    }
    return null
  } catch (err) {
    console.warn('Camera error:', err)
    Alert.alert('Notice', 'Camera not available on this device or emulator. Please choose from gallery or select a sample photo.')
    return null
  }
}

// Quick testing sample photos matching web portal
export const SAMPLE_CIVIC_PHOTOS = {
  pothole: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80',
  garbage: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=800&auto=format&fit=crop&q=80',
  streetlight: 'https://images.unsplash.com/photo-1542385151-efd9000785a0?w=800&auto=format&fit=crop&q=80',
  water_leak: 'https://images.unsplash.com/photo-1584679109597-c656b19974c9?w=800&auto=format&fit=crop&q=80',
  resolution_fixed: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
  resolution_clean: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=800&auto=format&fit=crop&q=80',
}
