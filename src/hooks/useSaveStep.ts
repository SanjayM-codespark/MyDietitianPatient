import { useState } from 'react';
import { errorMessage } from '../api/client';
import { ApiUser, UpdateMeBody } from '../api/patient';
import { appAlert } from '../components/AppAlert';
import { useSession } from '../context/SessionContext';

/** Saves one onboarding step with PUT /me; resolves to the user, or null on error (already shown). */
export function useSaveStep() {
  const { saveProfile } = useSession();
  const [saving, setSaving] = useState(false);

  const save = async (body: UpdateMeBody): Promise<ApiUser | null> => {
    if (saving) {
      return null;
    }
    setSaving(true);
    try {
      return await saveProfile(body);
    } catch (e) {
      appAlert('Could not save your details', errorMessage(e), undefined, { tone: 'warning' });
      return null;
    } finally {
      setSaving(false);
    }
  };

  return { saving, save };
}
