export const answerOptions = {
  lastDentalVisit: [
    ['LESS_THAN_3_MONTHS', '< 3 months ago'],
    ['LESS_THAN_6_MONTHS', '< 6 months ago'],
    ['A_YEAR_AGO', 'About a year ago'],
    ['DONT_REMEMBER', "Don't remember"],
  ],
  dentalCareStart: [
    ['TEENAGER', 'As a teenager'],
    ['ABOUT_20', 'Around 20 y/o'],
    ['ABOUT_30', 'Around 30 y/o'],
    ['AFTER_30', 'After 30 y/o'],
  ],
  washTeethFrequency: [
    ['NEVER', 'Never'],
    ['ONCE', 'Once'],
    ['TWICE', 'Twice'],
    ['MORE_THAN_THRICE', '3+ times'],
  ],
  oralHygieneDuration: [
    ['AROUND_1_MINUTE', '~1 minute'],
    ['ABOUNT_2_MINUTES', '~2 minutes'],
    ['MORE_THAN_2_MINUTES', '> 2 minutes'],
    ['I_DONT_KNOW', "I don't know"],
  ],
  changeToothBrushFrequency: [
    ['EVERY_3_MONTHS', 'Every 3 months'],
    ['EVERY_6_MONTHS', 'Every 6 months'],
    ['EVERY_YEAR', 'Every year'],
    ['AS_OCCUR', 'As needed'],
  ],
} as const;
