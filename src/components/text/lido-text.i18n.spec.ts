import i18next from '../../utils/i18n';

describe('learner-facing text translation fallback', () => {
  const translate = (text: string) => i18next.t(text, { defaultValue: text });

  it.each([
    'यह प्रश्न:उत्तर है',
    'प्रश्न:उत्तर',
    'प्रश्न:उत्तर:तीन',
    '"प्रश्न:उत्तर"',
    'प्रश्न|उत्तर',
    'प्रश्न, उत्तर! सही?',
  ])('preserves complete Hindi text containing special characters: %s', text => {
    expect(translate(text)).toBe(text);
  });

  it('preserves the phonics marker for the component to remove later', () => {
    expect(translate('कमल_phonics')).toBe('कमल_phonics');
  });

  it('continues translating existing translation keys', () => {
    expect(translate('Exit button')).toBe(i18next.t('Exit button'));
    expect(translate('instruction.mcq')).toBe(i18next.t('instruction.mcq'));
  });

  it('preserves learner text through the fixed-language home translation path', () => {
    const text = 'प्रश्न:उत्तर:तीन';
    expect(i18next.getFixedT('hi')(text, { defaultValue: text })).toBe(text);
  });
});

