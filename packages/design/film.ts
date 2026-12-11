// Film tokens: the same monochrome system as tokens.css, as constants for Remotion.
// Films can't read CSS custom properties while rendering, so they import these.
// Keep this file and tokens.css in step.

export type FilmTheme = 'light' | 'dark';

export const FILM_COLOURS = {
  light: {
    bg: '#F5F5F6',      // the screen (matches --scr), not page white
    paper: '#FFFFFF',   // chips and cards on the screen
    ink: '#0B0B0C',
    body: '#3A3B42',
    mute: '#62636B',
    faint: '#A6A6AE',
    line: '#DEDEE2',
    dash: '#D7D7DC',
    back: '#8A8A92',    // de-emphasised marks, dropped units, old values
  },
  dark: {
    bg: '#141416',
    paper: '#1E1E22',
    ink: '#F2F2F4',
    body: '#C9C9CF',
    mute: '#A6A6AE',
    faint: '#5C5C64',
    line: '#2C2C32',
    dash: '#34343A',
    back: '#9C9CA4',
  },
} as const;

export const FONTS = {
  sans: 'Geist, system-ui, sans-serif',
  mono: '"Geist Mono", ui-monospace, monospace',
};

export const CANVAS = { width: 1920, height: 1080, fps: 30 } as const;

// Minimum sizes in canvas pixels. Below these, text is unreadable on a phone-sized player.
export const TYPE_MIN = { label: 26, body: 32, equation: 40 } as const;

// Keep the bottom band free: the player draws captions and controls there.
export const SAFE = { x: 120, top: 96, bottom: 150 } as const;
