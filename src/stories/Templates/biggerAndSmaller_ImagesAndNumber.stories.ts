import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';

const meta: Meta = {
  title: 'Templates/biggerAndSmaller_ImagesAndNumber',
  argTypes: {
    num1: { control: 'number' },
    num2: { control: 'number' },
    answer: { control: 'number' },
    question: { control: 'text' },
    questionAudio: { control: 'text' },
    num1Audio: { control: 'text' },
    num2Audio: { control: 'text' },
    lang: { control: 'text' },
  },
};

export default meta;

const assetBase = 'https://pub-62e8070e4be74a11aa7e126e9d855cce.r2.dev';

const escapeXml = (value: unknown) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/"/g, '&quot;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/'/g, '&apos;');

const navigation = `exit-button-url="${assetBase}/Navbar-buttons/Close.png" prev-button-url="${assetBase}/Navbar-buttons/Previous.png" next-button-url="${assetBase}/Navbar-buttons/Next.png" speaker-button-url="${assetBase}/Navbar-buttons/NavAudio.png"`;

const avatar = `<lido-cell layout="pos" id="pos1" disable-edit="true" value="pos2" height="landscape.344px,portrait.402px" width="landscape.310px,portrait.398px" x="landscape.86%, portrait.28%" y="landscape.66%, portrait.72%" aria-hidden="true" z="1" bg-color="transparent" visible="true" onEntry=""><lido-avatar id="lido-avatar" disable-edit="true" visible="true" height="100%" width="100%" src="${assetBase}/temp2/chimplecharacter.riv" alt-text="chimpleCharacterRive"></lido-avatar></lido-cell>`;

const renderImageVariant = (args: any) => {
  const num1 = Math.max(0, Number(args.num1 ?? 0));
  const num2 = Math.max(0, Number(args.num2 ?? 0));
  const answer = escapeXml(args.answer ?? '');
  const question = escapeXml(args.question ?? '');
  const questionAudio = escapeXml(args.questionAudio ?? '');
  const num1Audio = escapeXml(args.num1Audio ?? '');
  const num2Audio = escapeXml(args.num2Audio ?? '');
  const lang = escapeXml(args.lang ?? 'en');
  const ball = `${assetBase}/GroupSum/ball_fishtank.png`;
  const stone = `${assetBase}/total/stone_04.png`;

  const images = (src: string, count: number) => Array.from({ length: count }, () =>
    `<lido-image type="text" margin="" id="" visible="true" src="${src}" height="80px" width="80px"></lido-image>`
  ).join('');

  const target = (id: string, value: number, audio: string, src: string, count: number) =>
    `<lido-cell layout="row" disable-speak="true" visible="true" margin="landscape.0px, portrait.64px 0px 0px 0px" height="74%" width="landscape.40%,portrait.46%" bg-color="orange" onEntry="this.justifyContent='flex-start'; this.align-items='flex-start'; this.border-radius='15px'; this.padding='14px'" type="click" id="${id}" value="${escapeXml(value)}" audio="${audio}" onCorrect="this.border='5px solid green';this.cellBorderAnimate='#65BC46';" onInCorrect="this.vibrate='horizontal-shake';">${images(src, count)}</lido-cell>`;

  const xml = `<main><lido-container template-id="quizMathBiggerAndSmaller" lang="${lang}" disable-speak="true" visible="true" id="lido-container" onInCorrect="lido-avatar.avatarAnimate='Fail';this.sleep='2000';" onCorrect="lido-avatar.avatarAnimate='Success';this.sleep='2300';" bg-image="${assetBase}/trace/Sky.png" objective="${answer}" is-continue-on-correct="true" is-allow-only-correct="true" custom-style="#question{box-shadow: none !important;}" ${navigation} onEntry="question.speak='true';">
${avatar}
<lido-cell layout="landscape.col,portrait.col" visible="true" disable-speak="true" width="landscape.94%, portrait.100%" height="landscape.90%,portrait.50%" bg-color="transparent" onEntry="this.justifyContent='space-between';" margin="landscape.82px 0px 0px -138px,portrait.-230px 0px 0px 0px">
  <lido-cell layout="row" visible="true" disable-speak="true" margin="landscape.0px, portrait.64px 0px 0px 0px" height="126px" width="landscape.96%,portrait.100%" bg-color="transparent" onEntry="this.justifyContent='center';">
    <lido-text id="question" audio="${questionAudio}" tab-index="2" visible="true" value="" string="${question}" font-family="'Baloo Bhai 2'" font-color="black" font-size="landscape.100px, portrait.84px" bg-color="transparent" onEntry="this.fontWeight='800'; this.speak='true';"></lido-text>
  </lido-cell>
  <lido-cell layout="row" disable-speak="true" visible="true" margin="" onEntry="this.border-radius='26px';" height="80%" width="landscape.100%,portrait.100%" bg-color="transparent">
    ${target('group1', num1, num1Audio, ball, num1)}
    ${target('group2', num2, num2Audio, stone, num2)}
  </lido-cell>
</lido-cell></lido-container></main>`;

  return html`<lido-home .xmlData=${xml}></lido-home>`;
};

const renderNumberVariant = (args: any) => {
  const num1 = escapeXml(args.num1 ?? '');
  const num2 = escapeXml(args.num2 ?? '');
  const answer = escapeXml(args.answer ?? '');
  const question = escapeXml(args.question ?? '');
  const questionAudio = escapeXml(args.questionAudio ?? '');
  const num1Audio = escapeXml(args.num1Audio ?? '');
  const num2Audio = escapeXml(args.num2Audio ?? '');
  const lang = escapeXml(args.lang ?? 'en');

  const option = (id: string, value: string, audio: string) =>
    `<lido-text id="${id}" audio="${audio}" width="300px" height="300px" visible="true" value="${value}" string="${value}" font-family="'Baloo Bhai 2'" font-color="black" font-size="landscape.130px, portrait.100px" bg-color="orange" onEntry="this.fontWeight='800'; this.border-radius='15px'" type="click" onCorrect="this.border='5px solid green';this.cellBorderAnimate='#65BC46';" onInCorrect="this.vibrate='horizontal-shake';"></lido-text>`;

  const xml = `<main><lido-container template-id="quizMathBiggestAndSmallest" lang="${lang}" visible="true" disable-speak="true" id="lido-container" onInCorrect="lido-avatar.avatarAnimate='Fail';this.sleep='2000';" onCorrect="lido-avatar.avatarAnimate='Success';this.sleep='2300';" bg-image="${assetBase}/trace/Sky.png" objective="${answer}" is-continue-on-correct="true" is-allow-only-correct="true" custom-style="#question{box-shadow: none !important;}" ${navigation} onEntry="question.speak='true';">
${avatar}
<lido-cell layout="landscape.col,portrait.col" visible="true" disable-speak="true" width="landscape.94%, portrait.100%" height="landscape.90%,portrait.50%" bg-color="transparent" onEntry="this.justifyContent='space-between';" margin="landscape.82px 0px 0px -138px,portrait.-230px 0px 0px 0px">
  <lido-cell layout="row" visible="true" disable-speak="true" margin="landscape.0px, portrait.64px 0px 0px 0px" height="126px" width="landscape.96%,portrait.100%" bg-color="transparent" onEntry="this.justifyContent='center';">
    <lido-text id="question" audio="${questionAudio}" tab-index="2" visible="true" value="" string="${question}" font-family="'Baloo Bhai 2'" font-color="black" font-size="landscape.100px, portrait.84px" bg-color="transparent" onEntry="this.fontWeight='800'; this.speak='true';"></lido-text>
  </lido-cell>
  <lido-cell layout="row" visible="true" margin="" disable-speak="true" onEntry="this.border-radius='26px';" height="80%" width="landscape.100%,portrait.100%" bg-color="transparent">
    ${option('text1', num1, num1Audio)}
    ${option('text2', num2, num2Audio)}
  </lido-cell>
</lido-cell></lido-container></main>`;

  return html`<lido-home .xmlData=${xml}></lido-home>`;
};

export const BiggerAndSmaller: StoryObj = {
  args: { num1: 4, num2: 2, answer: 4, question: 'Which group is bigger?', questionAudio: '', num1Audio: '', num2Audio: '', lang: 'en' },
  render: renderImageVariant,
};

export const BiggestAndSmallest: StoryObj = {
  args: { num1: 31, num2: 20, answer: 31, question: 'Which number is biggest?', questionAudio: '', num1Audio: '', num2Audio: '', lang: 'en' },
  render: renderNumberVariant,
};
