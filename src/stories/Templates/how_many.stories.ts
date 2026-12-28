import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';

const meta: Meta = {
  title: 'Templates/how_many',
  argTypes: {
    answer: { control: 'number' },
    firstNumber: { control: 'number' },
    numberOfImages: { control: 'number' },
    options: { control: 'object' },
    optionAudios: { control: 'object' },
    answerAudio: { control: 'text' },
    firstNumberAudio: { control: 'text' },
    lang: { control: 'text' },
  },
};
export default meta;

const assetBase = 'https://pub-62e8070e4be74a11aa7e126e9d855cce.r2.dev';
const escapeXml = (value: unknown) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/'/g, '&apos;');

const renderHowMany = (args: any) => {
  const answer = Number(args.answer ?? 0);
  const firstNumber = Number(args.firstNumber ?? 0);
  const numberOfImages = Math.max(0, Number(args.numberOfImages ?? answer));
  const options = Array.isArray(args.options) ? args.options : [];
  const optionAudios = Array.isArray(args.optionAudios) ? args.optionAudios : [];
  const answerAudio = String(args.answerAudio ?? '');
  const firstNumberAudio = String(args.firstNumberAudio ?? '');
  const lang = escapeXml(args.lang ?? 'en');

  const stoneImages = Array.from({ length: numberOfImages }, () =>
    `<lido-image type="text" visible="true" src="${assetBase}/total/stone_01.png" width="landscape.67px,portrait.50px"></lido-image>`
  ).join('');

  const optionCells = options.map((value: unknown, index: number) => {
    const option = escapeXml(value);
    const audio = escapeXml(optionAudios[index] ?? '');
    const tabIndex = index + 10;
    return `<lido-cell layout="row" visible="true" margin="" audio="${audio}" onEntry="this.border-radius='14px';" height="250px" width="landscape.270px,portrait.300px" bg-color="orange" type="click" value="${option}" onCorrect="this.border='5px solid green';this.cellBorderAnimate='#65BC46';" onInCorrect="this.vibrate='horizontal-shake';"><lido-text id="text${tabIndex}" disable-speak="true" tab-index="${tabIndex}" visible="true" value="${option}" string="${option}" font-family="'Baloo Bhai 2'" font-color="black" font-size="landscape.130px, portrait.100px" bg-color="orange" onEntry="this.fontWeight='800';"></lido-text></lido-cell>`;
  }).join('');

  const firstNumberCell = `<lido-cell layout="row" visible="true" margin="" audio="${escapeXml(firstNumberAudio)}" onEntry="this.border-radius='14px';" height="250px" width="landscape.270px,portrait.300px" bg-color="orange" type="click" value="${escapeXml(firstNumber)}" onCorrect="this.border='5px solid green';this.cellBorderAnimate='#65BC46';" onInCorrect="this.vibrate='horizontal-shake';"><lido-text id="text2221" tab-index="2" disable-speak="true" visible="true" value="${escapeXml(firstNumber)}" string="${escapeXml(firstNumber)}" font-family="'Baloo Bhai 2'" font-color="black" font-size="landscape.130px, portrait.100px" bg-color="orange" onEntry="this.fontWeight='800';"></lido-text></lido-cell>`;
  const answerCell = `<lido-cell layout="row" visible="true" margin="" audio="${escapeXml(answerAudio)}" onEntry="this.border-radius='14px';" height="250px" width="landscape.270px,portrait.300px" bg-color="orange" type="click" value="${escapeXml(answer)}" onCorrect="this.border='5px solid green';this.cellBorderAnimate='#65BC46';lido-container.nextBtn='true';" onInCorrect="this.vibrate='horizontal-shake';"><lido-text id="text1" tab-index="2" disable-speak="true" visible="true" value="${escapeXml(answer)}" string="${escapeXml(answer)}" font-family="'Baloo Bhai 2'" font-color="black" font-size="landscape.130px, portrait.100px" bg-color="orange" onEntry="this.fontWeight='800';"></lido-text></lido-cell>`;

  const xml = `<main><lido-container lang="${lang}" visible="true" disable-speak="true" template-id="quizMathHowMany" id="lido-container" onInCorrect="lido-avatar.avatarAnimate='Fail';this.sleep='2000';" onCorrect="lido-avatar.avatarAnimate='Success';this.sleep='2300';" bg-image="${assetBase}/trace/Sky.png" objective="${escapeXml(answer)}" is-continue-on-correct="true" is-allow-only-correct="false" custom-style="#text11 { box-shadow: none !important; }" onEntry="text1.speak='true'" exit-button-url="${assetBase}/Navbar-buttons/Close.png" prev-button-url="${assetBase}/Navbar-buttons/Previous.png" next-button-url="${assetBase}/Navbar-buttons/Next.png" speaker-button-url="${assetBase}/Navbar-buttons/NavAudio.png">
  <lido-cell layout="pos" id="pos1" disable-edit="true" value="pos2" height="landscape.344px,portrait.402px" width="landscape.296px,portrait.398px" x="landscape.87%, portrait.28%" y="landscape.67%, portrait.77%" aria-hidden="true" z="1" bg-color="transparent" visible="true" onEntry=""><lido-avatar id="lido-avatar" disable-edit="true" visible="true" height="100%" width="100%" src="${assetBase}/temp2/chimplecharacter.riv" alt-text="chimpleCharacterRive"></lido-avatar></lido-cell>
  <lido-cell layout="row" disable-speak="true" visible="true" margin="landscape.122px 0px 0px -64px, portrait.-170px 0px 0px 0px" height="348px" width="landscape.95%,portrait.100%" bg-color="transparent" onEntry="this.justifyContent='center'; this.gap='12px';">
    <lido-cell visible="true" id="question_text" tab-index="555" margin="landscape.0px,portrait.0px" onEntry="this.border-radius='40px';this.display='flex'; this.boxShadow='0px 10px #f34d08'; this.justifyContent='center'; this.border='4px solid #f34d08';" height="140px" width="landscape.140px,portrait.34%" onTouch="questionNarration.speak='true'; this.transition='box-shadow 0.2s ease-in-out, transform 0.2s ease-in-out';" string="${escapeXml(answer)}" font-color="transparent" font-size="1px" audio="${escapeXml(answerAudio)}" bg-color="white"><lido-image visible="true" onTouch="questionNarration.speak='true';" src="${assetBase}/Navbar-buttons/NavAudio.png" width="auto"></lido-image><lido-text id="questionNarration" visible="false" string="${escapeXml(answer)}" audio="${escapeXml(answerAudio)}"></lido-text></lido-cell>
    <lido-cell visible="true" margin="" disable-speak="true" onEntry="this.border-radius='14px';this.display='flex';this.speak='true';this.justifyContent='flex-start'; this.flexWrap='wrap';" padding="0px 0px 0px 12px" height="auto" width="landscape.100%,portrait.100%" bg-color="white" string="" font-size="1px" gap="2px">${stoneImages}</lido-cell>
  </lido-cell>
  <lido-cell layout="landscape.row, portrait.col" disable-speak="true" visible="true" margin="landscape.0px 0px 0px -94px,portrait.0" onEntry="this.border-radius='26px';" height="landscape.390px,portrait.46%" width="landscape.92%,portrait.100%" bg-color="transparent">
    <lido-cell layout="row" visible="true" margin="" disable-speak="true" onEntry="this.border-radius='26px';" height="landcape.100%,portrait.50%" width="landscape.50%,portrait.100%" bg-color="transparent">${optionCells}</lido-cell>
    <lido-cell layout="row" visible="true" margin="" disable-speak="true" onEntry="this.border-radius='26px';" height="landcape.100%,portrait.50%" width="landscape.50%,portrait.100%" bg-color="transparent">${firstNumberCell}${answerCell}</lido-cell>
  </lido-cell>
</lido-container></main>`;

  return html`<lido-home .xmlData=${xml}></lido-home>`;
};

export const Default: StoryObj = {
  args: { answer: 4, numberOfImages: 4, firstNumber: 2, options: [6, 8], optionAudios: ['', ''], answerAudio: '', firstNumberAudio: '', lang: 'en' },
  render: renderHowMany,
};
