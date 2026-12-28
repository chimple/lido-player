import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';

const meta: Meta = {
  title: 'Templates/flash_card',
  argTypes: {
    lang: { control: 'select', options: ['en', 'ta', 'hi', 'kn', 'mr', 'pt'] },
    front: { control: 'text' },
    back: { control: 'text' },
    frontImage: { control: 'text' },
    backImage: { control: 'text' },
    frontAudio: { control: 'text' },
    backAudio: { control: 'text' },
  },
};
export default meta;

const scaffoldFiles: Record<string, string> = {
  en: 'EnglishWriteCardScaffoldV2.mp3', ta: 'tamil_voice_2.mp3', hi: 'HindiWriteCard.mp3',
  kn: 'KannadaWriteCard.mp3', mr: 'MarathiWriteCard.mp3', pt: 'PortugueseWriteCard.mp3',
};
const assetBase = 'https://pub-62e8070e4be74a11aa7e126e9d855cce.r2.dev';
const escapeXml = (value: unknown) => String(value ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&apos;');

const renderText = (id: string, text: string, audio: string, back = false) =>
  `<lido-text audio="${escapeXml(audio)}" id="${id}" ${back ? 'height="480px" width="495px"' : 'width="553px" height="217px"'} display="flex" onEntry="${back ? "this.textAlign='left'; this.lineHeight='1.5';" : "this.textAlign='center'; this.flexDirection='column'; this.justifyContent='center'; this.alignItems='center'; this.flexShrink='0';"}" font-family="'Baloo Bhai 2'" font-size="52px" z="1" font-color="${back ? '#000000' : 'black'}" font-weight="500" color="${back ? '#000000' : '#303030'}" string="${escapeXml(text).replace(/\r/g, '&#13;').replace(/\n/g, '&#10;')}" visible="true" y="${back ? 'landscape.35px, portrait.15px' : 'landscape.15px, portrait.15px'}" bg-color="white" margin="landscape.45px 0px 45px 0px, portrait.45px 0px 45px 0px"></lido-text>`;

const renderImage = (id: string, image: string, description: string) => image
  ? `<lido-image id="${id}" visible="true" src="${escapeXml(image)}" z="1" width="landscape.578px, portrait.738px" height="landscape.578px, portrait.738px" onEntry="this.flex-shrink='0';" border-radius="24px 24px 6px 6px" altText="${escapeXml(description)}"></lido-image>`
  : '';

const renderContent = (side: 'front' | 'back', args: any) => {
  const text = args[side] ?? '';
  const image = args[`${side}Image`] ?? '';
  const audio = args[`${side}Audio`] ?? '';
  return `${renderImage(
    `card_img_${side}`,
    image,
    `${text} ${image}`.trim(),
  )}${text ? renderText(side === 'front' ? 'txt1' : 'txt2', text, audio, side === 'back') : ''}`;
};

const renderFlashCard = (args: any) => {
  const lang = String(args.lang ?? 'en').toLowerCase();
  const front = String(args.front ?? '');
  const back = String(args.back ?? '');
  const customStyle = /[\r\n]/.test(front) || /[\r\n]/.test(back) ? '#txt1, #txt2 { white-space: pre-wrap; }' : '';
  const scaffold = `${assetBase}/writeCard/${scaffoldFiles[lang] ?? scaffoldFiles.en}`;
  const frontAudioAttr = args.frontAudio ? ` audio="${escapeXml(args.frontAudio)}"` : '';
  const backAudioAttr = args.backAudio ? ` audio="${escapeXml(args.backAudio)}"` : '';
  const xml = `<main>
    <lido-container template-id="flashcardtemplate" lang="${escapeXml(lang)}" id="lido-container" objective="" tab-index="1" value="mainContainer1" bg-image="${assetBase}/background-images/Write%20card.png" height="1600px" width="900px" bg-color="transparent" visible="true" custom-style="${customStyle}" onCorrect="lido-avatar.avatarAnimate='Success'; this.sleep='2000';" onEntry="this.justifyContent='space-around';" onInCorrect="lido-avatar.avatarAnimate='Fail'; this.sleep='2000';" show-check="false" is-continue-on-correct="true" after-drop="false" show-next-button="false" exit-button-url="${assetBase}/Navbar-buttons/Close.png" prev-button-url="${assetBase}/Navbar-buttons/Previous.png" next-button-url="${assetBase}/Navbar-buttons/Next.png" speaker-button-url="${assetBase}/Navbar-buttons/NavAudio.png">
      <lido-cell layout="pos" id="pos1" disable-edit="true" value="pos1" height="landscape.600px, portrait.700px" width="landscape.393px, portrait.485px" x="landscape.-24px, portrait.465px" y="landscape.385px, portrait.983px" aria-hidden="true" z="1" bg-color="transparent" visible="true" onEntry="this.flex-shrink='0';">
        <lido-avatar id="lido-avatar" disable-edit="true" visible="true" audio="${scaffold}" height="inherit" width="inherit" src="${assetBase}/temp2/chimplecharacter.riv" onEntry=""></lido-avatar>
      </lido-cell>
      <lido-cell layout="pos" id="pos2" disable-edit="true" value="pos2" width="landscape.594px, portrait.754px" height="landscape.725px, portrait.925px" x="landscape.519px, portrait.73px" y="landscape.127px, portrait.172px" aria-hidden="true" z="1" bg-color="transparent" visible="true" onEntry="this.flex-shrink='0';">
        <lido-flash-card auto-flip-after="4500" x="50" y="100" width="landscape.594px, portrait.754px" height="landscape.725px, portrait.925px" bg-color="transparent" onEntry="this.border-radius='32px';" onTouch="">
          <lido-cell layout="col" id="col1"${frontAudioAttr} slot="front" disable-edit="true" visible="true" width="landscape.594px, portrait.754px" height="landscape.910px, portrait.925px" bg-color="white" type="" tab-index="2" dropAttr="diagonal" onEntry="this.border-radius=32px; this.padding='8px 8px 16px 8px';" y="landscape.5px,portrait.10px" onTouch="">${renderContent('front', args)}</lido-cell>
          <lido-cell layout="col" tab-index="3"${backAudioAttr} id="col2" slot="back" disable-edit="true" visible="true" width="landscape.594px, portrait.754px" height="landscape.910px, portrait.925px" bg-color="white" type="" dropAttr="diagonal" onEntry="this.border-radius=32px; this.padding='8px 8px 16px 8px';" y="landscape.,portrait." onTouch="">${renderContent('back', args)}</lido-cell>
        </lido-flash-card>
      </lido-cell>
      <lido-cell id="arrow" layout="pos" type="click" value="cardAnswer" visible="false" x="" y="" width="landscape.190px, portrait.398px" height="landscape.107px, portrait.190px" z="4" bg-color="#F34D08" border-radius="14px" onTouch="this.nextBtn='true';"><lido-image visible="true" src="${assetBase}/Navbar-buttons/Next.png" width="100%" height="100%"></lido-image></lido-cell>
    </lido-container>
  </main>`;
  return html`<lido-home .xmlData=${xml}></lido-home>`;
};

export const NewlineContent: StoryObj = {
  args: { lang: 'en', front: 'What is 2 + 2?', back: 'The answer is\n4.', frontImage: '', backImage: '', frontAudio: '', backAudio: '' },
  render: renderFlashCard,
};

export const TamilScaffold: StoryObj = {
  args: { lang: 'ta', front: 'பழம்', back: 'Fruit\nApple', frontImage: '', backImage: '', frontAudio: '', backAudio: '' },
  render: renderFlashCard,
};
