import { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';

const meta: Meta = {
  title: 'Templates/numberIdentification_recognizeNumber',
  argTypes: {
    answer: { control: 'text' },
    audio: { control: 'text' },
    ...Object.fromEntries(Array.from({ length: 10 }, (_, digit) => [`digitAudio${digit}`, { control: 'text' }])),
  },
};

export default meta;

export const RecognizeNumber: StoryObj = {
  args: {
    answer: '777',
    audio: '',
    ...Object.fromEntries(Array.from({ length: 10 }, (_, digit) => [`digitAudio${digit}`, ''])),
  },
  render: args => html`<lido-home .xmlData=${getContainerXml(args)}></lido-home>`,
};

const escapeXml = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

function getContainerXml(args: Record<string, unknown>): string {
  const answer = String(args.answer ?? '777');
  const objective = answer.split('').join(',');
  const questionAudio = escapeXml(args.audio ?? '');
  const digitAudio = (digit: number) => escapeXml(args[`digitAudio${digit}`] ?? '');

  const dropTargets = answer.split('').map((digit, index) => `
    <lido-text id="drop${index + 1}" disable-speak="true" tab-index="8${index}" disable-edit="true" height="landscape.170px, portrait.auto" width="125px" visible="true" value="${escapeXml(digit)}" string="?" font-family="'Baloo Bhai 2'" font-color="#FFC805" type="drop" font-size="landscape.130px, portrait.100px" bg-color="transparent" onInCorrect="lido-avatar.avatarAnimate='Fail'; this.sleep='2000';" onEntry="this.fontWeight='800'; this.borderRadius='10px';" border-image="https://pub-62e8070e4be74a11aa7e126e9d855cce.r2.dev/sequence-box/card-slot_empty.png"></lido-text>`).join('');

  const digitOptions = Array.from({ length: 10 }, (_, digit) =>
    `<lido-text id="drag${digit}" audio="${digitAudio(digit)}" tab-index="${digit}" height="landscape.170px, portrait.125px" width="landscape.125px, portrait.90px" visible="true" value="${digit}" string="${digit}" font-family="'Baloo Bhai 2'" font-color="black" type="drag" font-size="104px" bg-color="#FFF4CD" onTouch="this.speak='true';" onEntry="this.fontWeight='800'; this.borderRadius='10px'; this.flex-shrink='0';"></lido-text>`,
  ).join('');

  return `<main><lido-container lang="en" template-id="quizMathRecognizeNumber" id="lido-container" disable-speak="true" objective="${escapeXml(objective)}" tab-index="1111" show-drop-border="false" is-continue-on-correct="true" is-allow-only-correct="true" value="mainContainer1" bg-image="https://pub-62e8070e4be74a11aa7e126e9d855cce.r2.dev/trace/Sky.png" height="100%" width="100%" bg-color="transparent" visible="true" onCorrect="lido-avatar.avatarAnimate='Success'; this.sleep='2000';" onEntry="questionNarration.speak='true'" onInCorrect="lido-avatar.avatarAnimate='Fail'; this.sleep='2000';" drop-action="infinite-drop" show-check="false" custom-style="#text11 { box-shadow: none !important; }" exit-button-url="https://pub-62e8070e4be74a11aa7e126e9d855cce.r2.dev/Navbar-buttons/Close.png" prev-button-url="https://pub-62e8070e4be74a11aa7e126e9d855cce.r2.dev/Navbar-buttons/Previous.png" next-button-url="https://pub-62e8070e4be74a11aa7e126e9d855cce.r2.dev/Navbar-buttons/Next.png" speaker-button-url="https://pub-62e8070e4be74a11aa7e126e9d855cce.r2.dev/Navbar-buttons/NavAudio.png">
  <lido-cell layout="pos" id="pos1" disable-edit="true" value="pos2" height="landscape.344px,portrait.402px" width="landscape.296px,portrait.398px" x="landscape.84%, portrait.28%" y="landscape.40%, portrait.77%" aria-hidden="true" z="1" bg-color="transparent" visible="true" onEntry="">
    <lido-avatar id="lido-avatar" disable-edit="true" visible="true" height="100%" width="100%" src="https://pub-62e8070e4be74a11aa7e126e9d855cce.r2.dev/temp2/chimplecharacter.riv" alt-text="{{chimpleCharacterRive}}"></lido-avatar>
  </lido-cell>
  <lido-cell layout="col" visible="true" disable-speak="true" margin="landscape.22px 0px 0px 0px, portrait.0px" height="landscape.62%,portrait.45%" width="landscape.96%,portrait.100%" bg-color="transparent" onEntry="this.justifyContent='center';" gap="50px">
    <lido-cell visible="true" id="question_text" tab-index="555" margin="landscape.0px,portrait.0px" onEntry="this.border-radius='40px';this.display='flex'; this.boxShadow='0px 10px #f34d08'; this.justifyContent='center'; this.border='4px solid #f34d08';" height="177px" width="landscape.204px,portrait.34%" onTouch="questionNarration.speak='true'; this.transition='box-shadow 0.2s ease-in-out, transform 0.2s ease-in-out';" string="${escapeXml(answer)}" font-color="transparent" font-size="1px" audio="${questionAudio}" bg-color="white">
      <lido-image visible="true" src="https://pub-62e8070e4be74a11aa7e126e9d855cce.r2.dev/Navbar-buttons/NavAudio.png" width="auto" onTouch="questionNarration.speak='true';"></lido-image>
    </lido-cell>
    <lido-text id="questionNarration" visible="false" string="${escapeXml(answer)}" audio="${questionAudio}"></lido-text>
    <lido-cell layout="row" id="question11" disable-speak="true" visible="true" margin="" height="landscape.192px,portrait.70%" width="landscape.84%,portrait.96%" bg-color="transparent" onEntry="this.justifyContent='center';">${dropTargets}</lido-cell>
  </lido-cell>
  <lido-cell layout="landscape.wrap, portrait.wrap" aria-hidden="true" visible="true" height="20%" width="95%" bg-color="transparent" margin="landscape.0px,portrait.0px 0px 125px 0px" onEntry="this.z-index='1'; this.grid-template-columns='repeat(auto-fill, minmax(140px, auto))'; this.gridTemplateRows='repeat(auto-fit, 145px)'; this.flexWrap='wrap'; this.justify-content='center';" gap="5px" disable-speak="true">${digitOptions}</lido-cell>
  </lido-container></main>`;
}
