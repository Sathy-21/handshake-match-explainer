import type { Profile } from '../lib/types.js';

/**
 * A made-up student. Her profile has the gap I found in my own: the primary
 * education entry has no graduation date, and the date sits on a second entry.
 */
export const maya: Profile = {
  name: 'Maya Okafor',
  primary: {
    id: 'edu-primary',
    school: 'Lakeside State University',
    degree: 'Bachelors',
    major: 'Computer Science',
    graduates: null,
    gpa: 3.4,
  },
  other: [
    {
      id: 'edu-resume',
      school: 'Lakeside State University',
      degree: null,
      major: null,
      graduates: '2028-05',
      gpa: null,
      note: 'Added from resume',
    },
  ],
};
