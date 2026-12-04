import overrides from './menuOverrides.json';
import type { MenuItem } from '../types';

export const MENU_REVISION: string = overrides.revision;

export const MENU_OVERRIDES = overrides.changes as unknown as Array<
  Partial<MenuItem> & { id: string }
>;
