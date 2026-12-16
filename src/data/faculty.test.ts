import { describe, expect, it } from 'vitest';
import {
  facultyBySlug,
  facultyGroups,
  facultyMembers,
  featuredFaculty,
  filterFacultyGroups,
  OTHER_SUBJECTS_LABEL,
  subjectRank,
  teacherCourses,
} from './faculty';

describe('faculty groups', () => {
  it('uses the O Level and A Level headings, with Kamran Ghulam alone in the untitled group', () => {
    expect(facultyGroups.map((group) => group.heading)).toEqual(['O Level', 'A Level', null]);
    expect(facultyGroups[2]!.members.map((m) => m.id)).toEqual(['kamran-ghulam']);
  });

  it('shows Kamran Ghulam right after Bilal Zindani on the faculty page', () => {
    const last = filterFacultyGroups('', '').slice(-1)[0]!.members.map((m) => m.id);
    expect(last.slice(-2)).toEqual(['bilal-zindani', 'kamran-ghulam']);
  });

  it('lists every teacher once overall, and both-level teachers in both groups', () => {
    expect(new Set(facultyMembers.map((m) => m.id)).size).toBe(facultyMembers.length);
    expect(facultyMembers).toHaveLength(49);
    const ids = (i: number) => facultyGroups[i]!.members.map((m) => m.id);
    expect(ids(0)).toContain('adeel-paperwala');
    expect(ids(1)).toContain('adeel-paperwala');
    expect(ids(0)).not.toContain('yahya-khan');
    expect(ids(1)).not.toContain('khurram-hussain');
  });

  it('orders teachers by subject within each group', () => {
    for (const group of facultyGroups.slice(0, 2)) {
      const ranks = group.members.map((m) => subjectRank(m.subjects[0]));
      expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    }
  });

  it('opens with Islamiyat and feeds the homepage strip from the same order', () => {
    expect(facultyMembers[0]!.id).toBe('khurram-hussain');
    expect(featuredFaculty()).toEqual(facultyMembers.slice(0, 8));
  });

  it('gives Sahar Jabeen Environmental Management at O Level only', () => {
    const sahar = facultyBySlug('sahar-jabeen')!;
    expect(teacherCourses(sahar)).toEqual([
      { level: 'O', subject: 'Sociology' },
      { level: 'O', subject: 'Environmental Management' },
      { level: 'A', subject: 'Sociology' },
    ]);
  });

  it('shows Dr. Yahya Khan with his title', () => {
    expect(facultyBySlug('yahya-khan')!.name).toBe('Dr. Yahya Khan');
  });
});

describe('filterFacultyGroups', () => {
  it('keeps headings only for groups with matches', () => {
    const groups = filterFacultyGroups('Psychology', '');
    expect(groups.map((group) => group.id)).toEqual(['a-level']);
    expect(groups[0]!.members.map((member) => member.id)).toEqual(['rehan-rehman', 'bilal-hassan']);
  });

  it('narrows to one level page', () => {
    const groups = filterFacultyGroups('', '', 'O');
    expect(groups.map((group) => group.id)).toEqual(['o-level']);
  });

  it('matches teachers with no subject under the other-subjects chip', () => {
    expect(filterFacultyGroups(OTHER_SUBJECTS_LABEL, '').map((group) => group.id)).toEqual(['more']);
  });

  it('applies the name search', () => {
    expect(filterFacultyGroups('', 'mahad').flatMap((group) => group.members.map((m) => m.id))).toEqual(['mahad-aamir']);
    expect(filterFacultyGroups('', 'nobody-by-this-name')).toEqual([]);
  });
});
