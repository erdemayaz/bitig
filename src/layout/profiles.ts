import type { LayoutProfile } from './types';

export const DEFAULT_LAYOUT_PROFILE_ID = 'standard-book';

export const BUILTIN_LAYOUT_PROFILES: readonly LayoutProfile[] = [
  {
    id: 'standard-book',
    name: 'Standard Book',
    description: 'Default Bitig book layout preserving classic compilation order.',
    defaultTheme: 'serif',
    geometry: {
      size: 'A4',
      margins: { top: '2cm', right: '2cm', bottom: '2cm', left: '2cm' },
      columns: 1,
      pageNumbering: 'decimal'
    },
    components: [
      { type: 'cover' },
      { type: 'copyright' },
      { type: 'toc' },
      { type: 'content', options: { chapterBreak: 'always' } }
    ]
  },
  {
    id: 'novel',
    name: 'Novel / Fiction',
    description: 'Compact A5 trade paperback layout tuned for narrative prose.',
    defaultTheme: 'serif',
    geometry: {
      size: 'A5',
      margins: { top: '2cm', right: '2cm', bottom: '2cm', left: '2cm' },
      columns: 1,
      pageNumbering: 'decimal'
    },
    components: [
      { type: 'cover' },
      { type: 'copyright' },
      { type: 'dedication' },
      { type: 'toc' },
      {
        type: 'content',
        options: {
          sectionHeaderStyle: 'title-only',
          chapterBreak: 'always',
          excludeSpecialSections: true
        }
      },
      { type: 'epilogue' }
    ]
  },
  {
    id: 'academic-article',
    name: 'Academic Article',
    description: 'A4 two-column scholarly article layout with compact margins and references.',
    defaultTheme: 'academic',
    geometry: {
      size: 'A4',
      margins: { top: '1.8cm', right: '1.8cm', bottom: '1.8cm', left: '1.8cm' },
      columns: 2,
      pageNumbering: 'decimal'
    },
    components: [
      { type: 'cover', options: { variant: 'academic-header' } },
      { type: 'abstract' },
      { type: 'content', options: { chapterBreak: 'none', excludeSpecialSections: true } },
      { type: 'bibliography' }
    ]
  },
  {
    id: 'thesis',
    name: 'Academic Thesis',
    description: 'Formal A4 thesis layout with binding margin and structured sections.',
    defaultTheme: 'academic',
    geometry: {
      size: 'A4',
      margins: { top: '2.5cm', right: '2.5cm', bottom: '2.5cm', left: '3.5cm' },
      columns: 1,
      pageNumbering: 'decimal'
    },
    components: [
      { type: 'cover', options: { variant: 'thesis-formal' } },
      { type: 'copyright' },
      { type: 'dedication' },
      { type: 'abstract' },
      { type: 'preface' },
      { type: 'toc' },
      { type: 'content', options: { chapterBreak: 'section-only', excludeSpecialSections: true } },
      { type: 'appendix' },
      { type: 'bibliography' },
      { type: 'epilogue' }
    ]
  },
  {
    id: 'minimal',
    name: 'Minimal Content',
    description: 'Bare content-only layout without cover, TOC, or backmatter.',
    defaultTheme: 'sans-serif',
    geometry: {
      size: 'A4',
      margins: { top: '2cm', right: '2cm', bottom: '2cm', left: '2cm' },
      columns: 1,
      pageNumbering: 'none'
    },
    components: [{ type: 'content', options: { chapterBreak: 'none' } }]
  }
];
