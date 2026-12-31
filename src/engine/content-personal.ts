/**
 * Chart-dependent advice rows for pages 4-5. Each row is [en, te, hi, ta].
 * The engine picks a row from the person's running Mahadasha, the strength of the area's house lord
 * and their own best and weakest months, then fills the {placeholders}. te/hi/ta are AI-drafted: native review needed.
 */
import type { Row } from './content';


/** Used in the decision line when every month is a good window. */
export const ALL_YEAR: Row = ['every month of the year', 'సంవత్సరంలోని ఏ నెలైనా', 'वर्ष का कोई भी महीना', 'ஆண்டின் எந்த மாதமும்'];

/** Second sentence of an area summary, from this person's own months. {months} {pause} */
export const SUMMARY_WINDOW: Record<'both' | 'bestOnly', Row> = {
  both: [
    'Your strongest stretch is {months}; the quietest is {pause}.',
    'మీ బలమైన కాలం {months}; నెమ్మదైన కాలం {pause}.',
    'आपका सबसे मज़बूत दौर {months} है; सबसे धीमा {pause}।',
    'உங்கள் வலுவான காலம் {months}; மெதுவான காலம் {pause}.',
  ],
  bestOnly: [
    'Your strongest stretch is {months}.',
    'మీ బలమైన కాలం {months}.',
    'आपका सबसे मज़बूत दौर {months} है।',
    'உங்கள் வலுவான காலம் {months}.',
  ],
};
