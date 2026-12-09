import { describe, expect, it } from 'vitest';
import {
  facultyGroups,
  facultyMembers,
  facultySections,
  featuredFaculty,
  filterFacultyGroups,
  OTHER_SUBJECTS_LABEL,
  unorderedFacultyIds,
} from './faculty';

describe('faculty order', () => {
  it('places every roster teacher exactly once', () => {
    const ids = facultySections.flatMap((section) => section.memberIds);
    expect(new Set(ids).size).toBe(ids.length);
    expect(unorderedFacultyIds()).toEqual([]);
    expect(facultyMembers).toHaveLength(ids.length);
  });

  it('opens with O2 (Islamiyat, Pakistan Studies, Urdu) and then O3 Science Line 1', () => {
    expect(facultyMembers.slice(0, 8).map((member) => member.subject)).toEqual([
      'Islamiyat',
      'Pakistan Studies',
      'Urdu',
      'Urdu',
      'Physics',
      'Chemistry',
      'Biology',
      'Computer Science',
    ]);
  });

  it('uses the O Level and A Level headings, with the unassigned teachers last', () => {
    expect(facultyGroups.map((group) => group.heading)).toEqual(['O Level', 'A Level', null]);
    expect(facultyGroups[facultyGroups.length - 1]!.members.every((member) => member.subject === null)).toBe(true);
  });

  it('puts the A Level teachers in the client order', () => {
    expect(facultySections[1]!.memberIds).toEqual([
      'mahad-aamir',
      'kashif-ismail',
      'yahya-khan',
      'rehan-rehman',
      'ahmed-bawany',
      'ali-hassan',
      'usama-rasheed',
      'sami-khatri',
    ]);
  });

  it('keeps teachers of the same subject next to each other within each level', () => {
    const family = (subject: string | null) => (subject ?? '').replace(/^Additional /, '');
    for (const group of facultyGroups) {
      const runs = group.members.map((member) => family(member.subject)).filter((s, i, all) => s !== all[i - 1]);
      expect(new Set(runs).size, `${group.id}: ${runs.join(', ')}`).toBe(runs.length);
    }
  });

  it('feeds the homepage strip from the start of the same order', () => {
    expect(featuredFaculty()).toEqual(facultyMembers.slice(0, 8));
  });
});

describe('filterFacultyGroups', () => {
  it('keeps headings only for groups with matches', () => {
    const groups = filterFacultyGroups('Psychology', '');
    expect(groups.map((group) => group.id)).toEqual(['a-level']);
    expect(groups[0]!.members.map((member) => member.id)).toEqual(['rehan-rehman']);
  });

  it('keeps display order within a subject across levels', () => {
    const ids = filterFacultyGroups('Computer Science', '').flatMap((group) => group.members.map((m) => m.id));
    expect(ids).toEqual(['zafar-ali-khan', 'zain-merchant', 'sami-khatri']);
  });

  it('matches teachers with no subject under the other-subjects chip', () => {
    const groups = filterFacultyGroups(OTHER_SUBJECTS_LABEL, '');
    expect(groups.map((group) => group.id)).toEqual(['more']);
  });

  it('applies the name search', () => {
    expect(filterFacultyGroups('', 'mahad').flatMap((group) => group.members.map((m) => m.id))).toEqual([
      'mahad-aamir',
    ]);
    expect(filterFacultyGroups('', 'nobody-by-this-name')).toEqual([]);
  });
});
