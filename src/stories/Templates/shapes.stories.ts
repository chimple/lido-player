import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';

const meta: Meta = {
  title: 'Templates/shapes',
  argTypes: {
    answer: { control: 'text' },
    question: { control: 'text' },
    questionAudio: { control: 'text' },
    options: { control: 'object' },
    lang: { control: 'text' },
  },
};
export default meta;

const assetBase = 'https://pub-62e8070e4be74a11aa7e126e9d855cce.r2.dev';
const escapeXml = (value: unknown) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/'/g, '&apos;');

const normalizeShape = (value: unknown) => String(value ?? '').trim().toLowerCase();

const correctAction = "this.border='5px solid green';this.cellBorderAnimate='#65BC46';lido-container.nextBtn='true';";
const incorrectAction = "this.vibrate='horizontal-shake';";

const renderMathsShapes = (args: any) => {
  const answer = normalizeShape(args.answer);
  const options = (Array.isArray(args.options) ? args.options : []).map(normalizeShape).slice(0, 4);
  while (options.length < 4) options.push('');
  const question = escapeXml(args.question);
  const questionAudio = escapeXml(args.questionAudio);
  const lang = escapeXml(args.lang ?? 'en');
  const sizes = options.map(shape => shape === 'rectangle' ? ['300px', '200px'] : ['300px', '300px']);
  const shape = (value: string, index: number, x: string, id: string) =>
    `<lido-shape class="shape" id="${escapeXml(id)}" shapeType="lido-${escapeXml(value)}" x="${x}" y="47%" width="${sizes[index][0]}" height="${sizes[index][1]}" bgColor="blue" value="${escapeXml(value)}" type="click" visible="true" disable-speak="true" onCorrect="${correctAction}" onInCorrect="${incorrectAction}"></lido-shape>`;

  const xml = `<main><lido-container lang="${lang}" disable-speak="true" visible="true" template-id="quizMathShapes" id="lido-container" onInCorrect="lido-avatar.avatarAnimate='Fail';this.sleep='2000';" onCorrect="lido-avatar.avatarAnimate='Success';this.sleep='2300';" bg-image="${assetBase}/trace/Sky.png" objective="${escapeXml(answer)}" is-continue-on-correct="true" is-allow-only-correct="false" custom-style=".shape { box-shadow: none !important; }" onEntry="question.speak='true';" exit-button-url="${assetBase}/Navbar-buttons/Close.png" prev-button-url="${assetBase}/Navbar-buttons/Previous.png" next-button-url="${assetBase}/Navbar-buttons/Next.png" speaker-button-url="${assetBase}/Navbar-buttons/NavAudio.png">
  <lido-cell layout="pos" id="pos1" disable-edit="true" value="pos2" height="landscape.308px,portrait.402px" width="landscape.275px,portrait.398px" x="landscape.85%, portrait.28%" y="landscape.70%, portrait.77%" aria-hidden="true" z="1" bg-color="transparent" visible="true" onEntry=""><lido-avatar id="lido-avatar" disable-edit="true" visible="true" height="100%" width="100%" src="${assetBase}/temp2/chimplecharacter.riv" alt-text="chimpleCharacterRive"></lido-avatar></lido-cell>
  <lido-cell layout="row" visible="true" margin="landscape.0px, portrait.-331px 0px 0px 0px" height="348px" width="landscape.96%,portrait.100%" bg-color="transparent" onEntry="this.justifyContent='center';" disable-speak="true"><lido-text id="question" audio="${questionAudio}" tab-index="2" visible="true" value="10" string="${question}" font-family="'Baloo Bhai 2'" font-color="black" font-size="landscape.100px, portrait.102px" bg-color="transparent" onEntry="this.fontWeight='800';"></lido-text></lido-cell>
  <lido-cell layout="landscape.row, portrait.col" disable-speak="true" visible="true" margin="landscape.-46px 0px 0px -94px,portrait.0" onEntry="this.border-radius='26px';" height="landscape.390px,portrait.46%" width="landscape.92%,portrait.100%" bg-color="transparent">
    <lido-cell layout="row" visible="true" margin="" onEntry="this.border-radius='26px';" disable-speak="true" height="landcape.100%,portrait.50%" width="landscape.50%,portrait.100%" bg-color="transparent">${shape(options[0], 0, '2%', options[0])}${shape(options[1], 1, '25%', options[1])}</lido-cell>
    <lido-cell layout="row" visible="true" margin="" onEntry="this.border-radius='26px';" disable-speak="true" height="landcape.100%,portrait.50%" width="landscape.50%,portrait.100%" bg-color="transparent">${shape(options[2], 2, '49%', options[2])}${shape(options[3], 3, '72%', options[3])}</lido-cell>
  </lido-cell>
</lido-container></main>`;
  return html`<lido-home .xmlData=${xml}></lido-home>`;
};

const renderLiteracyShapes = (args: any) => {
  const answer = normalizeShape(args.answer);
  const options = (Array.isArray(args.options) ? args.options : []).map(normalizeShape).slice(0, 4);
  while (options.length < 4) options.push('');
  const question = escapeXml(args.question);
  const questionAudio = escapeXml(args.questionAudio);
  const lang = escapeXml(args.lang ?? 'en');
  const answerMarkup = `<lido-cell layout="col" visible="true" margin="landscape.0, portrait.-26px 0px 0px -126px" height="492px" width="landscape.66%,portrait.86%" bg-color="transparent" onEntry="this.justifyContent='flex-start';" disable-speak="true"><lido-text id="question" tab-index="2" audio="${questionAudio}" visible="true" value="${question}" string="${question}" font-family="'Baloo Bhai 2'" font-color="black" font-size="landscape.90px, portrait.84px" bg-color="transparent" margin="landscape.0px 0px -103px 0px,portrait.0px" onEntry="this.fontWeight='800';" disable-speak="true"></lido-text><lido-shape class="shape" id="${escapeXml(answer)}" shapeType="lido-${escapeXml(answer)}" x="43%" y="34%" width="225px" height="225px" bgColor="blue" value="${escapeXml(answer)}" visible="true"></lido-shape></lido-cell>`;
  const optionText = (value: string) => `<lido-text id="option-${escapeXml(value)}" tab-index="2" visible="true" value="${escapeXml(value)}" string="${escapeXml(value)}" font-family="'Baloo Bhai 2'" font-color="black" font-size="landscape.50px, portrait.70px" height="200px" width="landscape.270px,portrait.326px" bg-color="orange" type="click" onCorrect="${correctAction}" onInCorrect="${incorrectAction}" onEntry="this.fontWeight='800'; this.border-radius='10px'" disable-speak="true"></lido-text>`;
  const xml = `<main><lido-container visible="true" id="lido-container" disable-speak="true" lang="${lang}" template-id="quizLiteracyAndShapes1" onInCorrect="lido-avatar.avatarAnimate='Fail';this.sleep='2000';" onCorrect="lido-avatar.avatarAnimate='Success';this.sleep='2300';" bg-image="${assetBase}/trace/Sky.png" objective="${escapeXml(answer)}" is-continue-on-correct="true" is-allow-only-correct="false" custom-style=".shape { box-shadow: none !important; }" exit-button-url="${assetBase}/Navbar-buttons/Close.png" prev-button-url="${assetBase}/Navbar-buttons/Previous.png" next-button-url="${assetBase}/Navbar-buttons/Next.png" speaker-button-url="${assetBase}/Navbar-buttons/NavAudio.png" onEntry="question.speak='true';">
  <lido-cell layout="pos" id="pos1" disable-edit="true" value="pos2" height="landscape.344px,portrait.360px" width="landscape.296px,portrait.368px" x="landscape.87%, portrait.30%" y="landscape.67%, portrait.77%" aria-hidden="true" z="1" bg-color="transparent" visible="true" onEntry=""><lido-avatar id="lido-avatar" disable-edit="true" visible="true" height="100%" width="100%" src="${assetBase}/temp2/chimplecharacter.riv" alt-text="chimpleCharacterRive"></lido-avatar></lido-cell>
  <lido-cell layout="row" visible="true" margin="landscape.166px 0px 0px -64px, portrait.-92px 0px 0px 0px" height="348px" width="landscape.95%,portrait.100%" bg-color="transparent" onEntry="this.justifyContent='center';" disable-speak="true">${answerMarkup}</lido-cell>
  <lido-cell layout="landscape.row, portrait.col" visible="true" margin="landscape.-46px 0px 0px -94px,portrait.0" onEntry="this.border-radius='26px';" height="landscape.390px,portrait.46%" width="landscape.92%,portrait.100%" bg-color="transparent" disable-speak="true"><lido-cell layout="row" visible="true" margin="" onEntry="this.border-radius='26px';" height="landcape.100%,portrait.50%" width="landscape.50%,portrait.100%" bg-color="transparent" disable-speak="true">${optionText(options[0])}${optionText(options[1])}</lido-cell><lido-cell layout="row" visible="true" margin="" onEntry="this.border-radius='26px';" height="landcape.100%,portrait.50%" width="landscape.50%,portrait.100%" bg-color="transparent" disable-speak="true">${optionText(options[2])}${optionText(options[3])}</lido-cell></lido-cell>
</lido-container></main>`;
  return html`<lido-home .xmlData=${xml}></lido-home>`;
};

export const MathsShapes: StoryObj = {
  args: { answer: 'circle', question: 'Which one is a circle?', questionAudio: '', options: ['rectangle', 'circle', 'triangle', 'square'], lang: 'en' },
  render: renderMathsShapes,
};

export const LiteracyAndShapes1: StoryObj = {
  args: { answer: 'circle', question: 'Find the circle.', questionAudio: '', options: ['rectangle', 'circle', 'triangle', 'square'], lang: 'en' },
  render: renderLiteracyShapes,
};
