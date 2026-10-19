// Foldset palette: the app's graphite and ink (Sources/Theme.swift) on paper, one accent.
// Green is the app's "将创建" dot and the icon's status light, used only for things that are about to happen or just did.
export const C = {
  paper: '#FFFFFF',
  mist: '#F3F3F5',
  fog: '#E9E9EC',
  line: '#E2E2E6',
  ink: '#111112',
  mute: '#6E6E75',
  mute2: '#9A9AA1',
  // app (dark)
  canvas: '#1B1A1F',
  surface: '#232227',
  control: '#2D2C33',
  inverse: '#F2F2F3',
  border: 'rgba(255,255,255,0.09)',
  connector: '#48484A',
  aInk: '#F2F2F3',
  aInk2: '#98989D',
  aInk3: '#8E8E93',
  ok: '#30D158',
  bad: '#FF6961',
  warn: '#FFD60A',
  violet: '#8B7FD6',
};

export const FONT = {
  sans: 'system-ui, -apple-system, "PingFang SC", sans-serif',
  display: 'system-ui, -apple-system, "PingFang SC", sans-serif',
  mono: '"SF Mono", ui-monospace, Menlo, monospace',
};

// Green dot center inside public/icon.png (616 x 538), as fractions of the image.
export const ICON_AR = 616 / 538;
export const ICON_DOT = { x: 77 / 616, y: 209 / 538, r: 13.5 / 616 };
