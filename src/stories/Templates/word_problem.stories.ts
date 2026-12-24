import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';

const meta: Meta = {
  title: 'Templates/word_problem',
  argTypes: {
    question: { control: 'text' },
    questionAudio: { control: 'text' },
    answer: { control: 'text' },
    digitAudios: { control: 'object' },
    lang: { control: 'text' },
  },
};
export default meta;

const assetBase = 'https://pub-62e8070e4be74a11aa7e126e9d855cce.r2.dev';
const escapeXml = (value: unknown) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/'/g, '&apos;');

const renderWordProblem = (args: any) => {
  const answer = String(args.answer ?? '');
  const question = escapeXml(args.question ?? '');
  const questionAudio = escapeXml(args.questionAudio ?? '');
  const digitAudios = args.digitAudios && typeof args.digitAudios === 'object' ? args.digitAudios : {};
  const lang = escapeXml(args.lang ?? 'en');
  const objective = answer.split('').join(',');

  const drops = answer.split('').map((digit, index) =>
    `<lido-text id="drop${index + 1}" disable-speak="true" tab-index="88${index + 1}" disable-edit="true" height="landscape.170px, portrait.auto" width="125px" visible="true" value="${escapeXml(digit)}" string="?" font-family="'Baloo Bhai 2'" font-color="#FFC805" type="drop" is-allow-only-one-drop="true" font-size="landscape.130px, portrait.100px" bg-color="transparent" onEntry="this.lineHeight='1.2';this.fontWeight='800'; this.borderRadius='10px';" border-image="${assetBase}/sequence-box/card-slot_empty.png"></lido-text>`
  ).join('');

  const drags = Array.from({ length: 10 }, (_, digit) =>
    `<lido-text id="drag${digit}" audio="${escapeXml(digitAudios[String(digit)] ?? '')}" height="landscape.170px, portrait.125px" width="landscape.125px, portrait.90px" visible="true" value="${digit}" string="${digit}" font-family="'Baloo Bhai 2'" font-color="black" type="drag" font-size="104px" bg-color="#FFF4CD" onEntry="this.lineHeight='1.2';this.fontWeight='800'; this.borderRadius='10px'; this.flex-shrink='0';"></lido-text>`
  ).join('');

  const xml = `<main><lido-container lang="${lang}" id="lido-container" template-id="fillAnswer" disable-speak="true" objective="${escapeXml(objective)}" tab-index="1" exit-button-url="${assetBase}/Navbar-buttons/Close.png" prev-button-url="${assetBase}/Navbar-buttons/Previous.png" next-button-url="${assetBase}/Navbar-buttons/Next.png" speaker-button-url="${assetBase}/Navbar-buttons/NavAudio.png" show-drop-border="false" is-continue-on-correct="true" is-allow-only-correct="true" value="mainContainer1" bg-image="${assetBase}/trace/Sky.png" height="100%" width="100%" bg-color="transparent" visible="true" onCorrect="lido-avatar.avatarAnimate='Success'; this.sleep='2000';" onEntry="this.lineHeight='1.2'; question.speak='true'" onInCorrect="lido-avatar.avatarAnimate='Fail'; this.sleep='2000';" drop-action="infinite-drop" show-check="false" custom-style="#question11, #text12 { box-shadow: none !important; }">
  <lido-cell layout="pos" id="pos1" disable-edit="true" value="pos2" height="landscape.344px,portrait.402px" width="landscape.296px,portrait.398px" x="landscape.82%, portrait.28%" y="landscape.40%, portrait.77%" aria-hidden="true" z="1" bg-color="transparent" visible="true" onEntry="this.lineHeight='1.2';"><lido-avatar id="lido-avatar" disable-edit="true" visible="true" height="100%" width="100%" src="${assetBase}/temp2/chimplecharacter.riv" alt-text="chimpleCharacterRive"></lido-avatar></lido-cell>
  <lido-cell layout="col" visible="true" margin="landscape.32px 0px 19px 0px, portrait.0px" height="landscape.70%,portrait.45%" width="landscape.92%,portrait.100%" bg-color="transparent" onEntry="this.lineHeight='1.2';this.justifyContent='center';" disable-speak="true">
    <lido-cell layout="row" id="question11" visible="true" margin="" height="landscape.330px,portrait.70%" width="landscape.auto,portrait.96%" bg-color="transparent" onEntry="this.lineHeight='1.2';this.justifyContent='center';" disable-speak="true"><lido-text id="question" tab-index="2" visible="true" value="${question}" string="${question}" audio="${questionAudio}" font-family="'Baloo Bhai 2'" font-color="black" font-size="50px" bg-color="transparent" onEntry="this.lineHeight='1.2';this.fontWeight='600';"></lido-text></lido-cell>
    <lido-cell layout="row" visible="true" margin="" height="landscape.170px,portrait.125px" width="380px" bg-color="transparent" onEntry="this.lineHeight='1.2';this.justifyContent='center';" disable-speak="true">${drops}</lido-cell>
  </lido-cell>
  <lido-cell layout="landscape.wrap, portrait.wrap" aria-hidden="true" visible="true" height="20%" width="95%" bg-Color="transparent" margin="landscape.0px,portrait.0px 0px 125px 0px" onEntry="this.lineHeight='1.2';this.z-index='1'; this.grid-template-columns='repeat(auto-fill, minmax(140px, auto))'; this.gridTemplateRows='repeat(auto-fit, 145px)'; this.flexWrap='wrap'; this.justify-content='center';" gap="5px" disable-speak="true">${drags}</lido-cell>
</lido-container></main>`;
  return html`<lido-home .xmlData=${xml}></lido-home>`;
};

export const Default: StoryObj = {
  args: {
    answer: '9',
    question: 'Ali has 12 apples and gives 3 away. How many are left?',
    questionAudio: '',
    digitAudios: {},
    lang: 'en',
  },
  render: renderWordProblem,
};
