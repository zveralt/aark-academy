/**
 * The level filter on the homepage #fees section: one strip of pills that drives both the
 * fees card and the timetable. Each group pre-fills the registration form with its `level`.
 */
import type { LevelId } from './registration';

export type GroupId = 'o2' | 'o3' | 'as' | 'a2';

export type Group = {
  id: GroupId;
  /** Pill label. */
  label: string;
  /** Level sent to the registration form. */
  level: LevelId;
};

export const groups: Group[] = [
  { id: 'o2', label: 'O2', level: 'o-level' },
  { id: 'o3', label: 'O3', level: 'o-level' },
  { id: 'as', label: 'AS Level', level: 'as' },
  { id: 'a2', label: 'A2 Level', level: 'a2' },
];
