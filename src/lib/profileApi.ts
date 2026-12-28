import { z } from 'zod';
import { getApiBaseUrl } from './apiConfig';

export const ProfileSettingsValuesSchema = z.object({
  avatarUrl: z.string().nullable(),
  name: z.string(),
  bio: z.string(),
  twitterLink: z.string(),
  streamerMode: z.boolean(),
});

export type ProfileSettingsValues = z.infer<typeof ProfileSettingsValuesSchema>;

const API_BASE = getApiBaseUrl();

export async function fetchProfile(jwt: string): Promise<ProfileSettingsValues> {
  const res = await fetch(`${API_BASE}/api/user/profile`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${jwt}`,
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch profile: ${res.status}`);
  }

  return res.json() as Promise<ProfileSettingsValues>;
}

export async function updateProfile(
  jwt: string,
  data: ProfileSettingsValues,
): Promise<ProfileSettingsValues> {
  const res = await fetch(`${API_BASE}/api/user/profile`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${jwt}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error(`Failed to update profile: ${res.status}`);
  }

  return res.json() as Promise<ProfileSettingsValues>;
}
