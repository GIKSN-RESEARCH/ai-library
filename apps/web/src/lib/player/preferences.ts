export const playbackRates = [0.75, 1, 1.25, 1.5, 2] as const;

export type PlaybackRate = typeof playbackRates[number];

export interface PlayerPreferences {
  speed: PlaybackRate;
  captions: boolean;
  narration: boolean;
  volume: number;
  muted: boolean;
}

const preferenceKey = 'ai-library-player';
const defaults: PlayerPreferences = { speed: 1, captions: true, narration: true, volume: 1, muted: false };

export function readPreferences(): PlayerPreferences {
  try {
    const saved = JSON.parse(localStorage.getItem(preferenceKey) ?? 'null') as Partial<PlayerPreferences> | null;
    if (!saved) return { ...defaults };
    return {
      speed: playbackRates.find((rate) => rate === saved.speed) ?? defaults.speed,
      captions: typeof saved.captions === 'boolean' ? saved.captions : defaults.captions,
      narration: typeof saved.narration === 'boolean' ? saved.narration : defaults.narration,
      volume: typeof saved.volume === 'number' && saved.volume >= 0 && saved.volume <= 1 ? saved.volume : defaults.volume,
      muted: typeof saved.muted === 'boolean' ? saved.muted : defaults.muted,
    };
  } catch {
    return { ...defaults };
  }
}

export function savePreferences(preferences: PlayerPreferences) {
  try {
    localStorage.setItem(preferenceKey, JSON.stringify(preferences));
  } catch {
    // Playback remains available when storage is disabled.
  }
}
