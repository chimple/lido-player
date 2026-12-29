import {
  isFitbDrop,
  prepareFitbSentence,
  reserveFitbDropSize,
  restoreFitbDropStyle,
  restoreFitbSentenceStyleIfEmpty,
} from './dragDropHandler';

describe('FITB drag/drop layout', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  const setup = (templateId = 'fillUp') => {
    const container = document.createElement('div');
    container.id = 'lido-container';
    container.setAttribute('template-id', templateId);
    const sentence = document.createElement('div');
    sentence.setAttribute('onEntry', "this.display='ruby';");
    sentence.style.display = 'ruby';
    const drop = document.createElement('div');
    drop.id = 'drop1';
    drop.setAttribute('type', 'drop');
    drop.setAttribute('drop-attr', 'stretch');
    sentence.append(drop);
    container.append(sentence);
    document.body.append(container);
    return { container, sentence, drop };
  };

  it('limits the layout path to FITB sentence drops', () => {
    const { container, drop } = setup();
    expect(isFitbDrop(drop, container)).toBe(true);
  });

  it('does not classify a non-FITB ruby sentence as FITB', () => {
    const { container, drop } = setup('dragAndDrop');

    expect(isFitbDrop(drop, container)).toBe(false);
  });

  it('wraps the sentence and reserves both answer dimensions', () => {
    const { sentence, drop } = setup();
    const drag = document.createElement('div');
    Object.defineProperty(drag, 'offsetWidth', { configurable: true, value: 142 });
    Object.defineProperty(drag, 'offsetHeight', { configurable: true, value: 48 });

    prepareFitbSentence(drop);
    reserveFitbDropSize(drop, drag);

    expect(sentence.style.flexWrap).toBe('wrap');
    expect(drop.style.width).toBe('142px');
    expect(drop.style.height).toBe('48px');
  });

  it('restores the drop and sentence styles after reset', () => {
    const { container, sentence, drop } = setup();
    const originalDropStyle = 'width: 164px; height: 73px;';
    drop.style.cssText = originalDropStyle;
    prepareFitbSentence(drop);
    const drag = document.createElement('div');
    Object.defineProperty(drag, 'offsetWidth', { configurable: true, value: 142 });
    Object.defineProperty(drag, 'offsetHeight', { configurable: true, value: 48 });
    reserveFitbDropSize(drop, drag);
    restoreFitbDropStyle(drop);
    restoreFitbSentenceStyleIfEmpty(container);

    expect(drop.style.cssText).toBe(originalDropStyle);
    expect(sentence.style.display).toBe('ruby');
    expect(sentence.style.flexWrap).toBe('');
  });
});
