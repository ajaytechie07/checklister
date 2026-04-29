export const HOTKEYS = {
  PALETTE: 'mod+k',
  NEW_SESSION: 'mod+n',
  CLOSE_SESSION: 'mod+enter',
  SEARCH: '/',
  NEXT_ITEM: 'j',
  PREV_ITEM: 'k',
  ADD_NOTE: 'n',
  HELP: '?',
  STATE_CHECKED: '1',
  STATE_PARTIAL: '2',
  STATE_CONCERN: '3',
  STATE_NA: '4',
} as const;

export type HotkeyKey = keyof typeof HOTKEYS;
