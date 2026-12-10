import { useState } from 'react';
import { Asset, ImagePickerResponse, launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { errorMessage, isApiError } from '../api/client';
import { uploadAvatar } from '../api/patient';
import { appAlert } from '../components/AppAlert';
import { useSession } from '../context/SessionContext';

const MAX_BYTES = 4 * 1024 * 1024; // POST /me/avatar: jpg/png/webp, max 4 MB

const PICK_OPTIONS = {
  mediaType: 'photo' as const,
  maxWidth: 1024,
  maxHeight: 1024,
  quality: 0.8 as const,
};

// iOS won't present the picker while the alert's modal is still closing
const afterAlert = (fn: () => void) => setTimeout(fn, 450);

/** "Change profile photo": take or choose a photo, then POST /me/avatar. */
export function useAvatarUpload() {
  const { setUser } = useSession();
  const [uploading, setUploading] = useState(false);

  const upload = async (asset: Asset) => {
    if (!asset.uri) {
      return;
    }
    if ((asset.fileSize ?? 0) > MAX_BYTES) {
      appAlert('Photo too large', 'Please choose a photo under 4 MB.', undefined, { tone: 'warning' });
      return;
    }
    setUploading(true);
    try {
      const type = asset.type ?? 'image/jpeg';
      const { user } = await uploadAvatar({
        uri: asset.uri,
        type,
        name: asset.fileName ?? `avatar.${type.split('/')[1] ?? 'jpg'}`,
      });
      setUser(user);
    } catch (e) {
      appAlert(
        'Could not update your photo',
        isApiError(e) ? e.field('avatar') ?? e.message : errorMessage(e),
        undefined,
        { tone: 'warning' },
      );
    } finally {
      setUploading(false);
    }
  };

  const handle = (res: ImagePickerResponse) => {
    if (res.didCancel) {
      return;
    }
    if (res.errorCode) {
      appAlert(
        res.errorCode === 'camera_unavailable' ? 'Camera not available' : 'Could not open photos',
        res.errorCode === 'permission'
          ? 'Please allow access in your phone’s Settings and try again.'
          : res.errorMessage ?? 'Please try again.',
        undefined,
        { tone: 'warning' },
      );
      return;
    }
    const asset = res.assets?.[0];
    if (asset) {
      upload(asset);
    }
  };

  const changePhoto = () =>
    appAlert(
      'Profile photo',
      'Take a new photo or choose one from your library.',
      [
        { text: 'Take Photo', onPress: () => afterAlert(() => launchCamera({ ...PICK_OPTIONS, saveToPhotos: false }, handle)) },
        {
          text: 'Choose from Library',
          onPress: () => afterAlert(() => launchImageLibrary({ ...PICK_OPTIONS, selectionLimit: 1 }, handle)),
        },
        { text: 'Cancel', style: 'cancel' },
      ],
      { icon: 'user' },
    );

  return { uploading, changePhoto };
}
