import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';

const meta: Meta = {
  title: 'Templates/page',
  argTypes: {
    layout: { control: 'select', options: ['default', 'inverted'] },
    lang: { control: 'select', options: ['en', 'hi', 'kn', 'mr', 'pt'] },
    content: { control: 'text' },
    audio: { control: 'text' },
    imageUrl: { control: 'text' },
    imagePrompt: { control: 'text' },
    textBackgroundTextColor: { control: 'color' },
    textColor: { control: 'color' },
  },
};
export default meta;

const assetBase = 'https://pub-62e8070e4be74a11aa7e126e9d855cce.r2.dev';
const scaffoldFiles: Record<string, string> = {
  en: 'EnglishWriteCardScaffoldV2.mp3', hi: 'HindiWriteCard.mp3', kn: 'KannadaWriteCard.mp3',
  mr: 'MarathiWriteCard.mp3', pt: 'PortugueseWriteCard.mp3',
};

const escapeXml = (value: unknown) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/'/g, '&apos;');

const underline = "this.textDecoration='underline'; this.textDecorationThickness='3px'; this.textUnderlineOffset='3px'; this.textDecorationSkipInk='none';";

function pageContentMarkup(args: any, layout: string) {
  const source = String(args.content ?? '');
  const narration = escapeXml(source.replace(/\[\[|\]\]/g, ''));
  const margin = layout === 'inverted'
    ? 'landscape.0px 0px 0px 27px,portrait.0px 0px 52px 0px'
    : 'landscape.0px 0px 0px 27px,portrait.0px 0px 60px 0px';
  const width = layout === 'inverted' ? 'landscape.47%,portrait.90%' : 'landscape.52%,portrait.90%';
  const marker = /\[\[([^\]\n]+)\]\]/g;
  const matches = [...source.matchAll(marker)];

  if (!matches.length) {
    return `<lido-text id="pageContent" tab-index="1" disable-edit="false" margin="${margin}" value="text1" visible="true" width="${width}" height="100%" bg-color="transparent" font-family="'Baloo 2', serif" font-size="44px" font-color="${escapeXml(args.textColor)}" string="${escapeXml(source)}" onEntry="this.fontWeight='500'; this.boxShadow='unset'; this.textAlign='start';"></lido-text><lido-text id="pageNarration" visible="false" audio="${escapeXml(args.audio)}" string="${narration}"></lido-text>`;
  }

  const parts: Array<[string, boolean]> = [];
  let cursor = 0;
  for (const match of matches) {
    parts.push(...source.slice(cursor, match.index).split(/\s+/).filter(Boolean).map(word => [word, false] as [string, boolean]));
    parts.push(...match[1].split(/\s+/).filter(Boolean).map(word => [word, true] as [string, boolean]));
    cursor = (match.index ?? 0) + match[0].length;
  }
  parts.push(...source.slice(cursor).split(/\s+/).filter(Boolean).map(word => [word, false] as [string, boolean]));
  const tokens = parts.map(([word, underlined]) =>
    `<lido-text visible="true" string="${escapeXml(word)}" padding="0px 7px 0px 0px" font-family="'Baloo 2', serif" font-size="44px" font-color="${escapeXml(args.textColor)}" onEntry="this.fontWeight='500';${underlined ? underline : ''} this.boxShadow='unset';"></lido-text>`
  ).join('');
  return `<lido-cell id="pageContent" layout="row" visible="true" margin="${margin}" width="${width}" height="100%" bg-color="transparent" onEntry="this.flexWrap='wrap'; this.alignContent='center'; this.justifyContent='flex-start';">${tokens}</lido-cell><lido-text id="pageNarration" visible="false" audio="${escapeXml(args.audio)}" string="${narration}"></lido-text>`;
}

const renderPage = (args: any) => {
  const layout = args.layout === 'inverted' ? 'inverted' : 'default';
  const lang = String(args.lang ?? 'en').toLowerCase();
  const scaffold = `${assetBase}/writeCard/${scaffoldFiles[lang] ?? scaffoldFiles.en}`;
  const content = pageContentMarkup(args, layout);
  const image = `<lido-image id="image1" disable-edit="false" margin="${layout === 'inverted' ? 'landscape.0px 0px 0px 0px,portrait.0px 0px 80px 0px' : 'landscape.0px 0px 0px 0px,portrait.-20px 0px 0px 0px'}" value="image1" visible="true" src="${escapeXml(args.imageUrl)}" width="${layout === 'inverted' ? 'landscape.704px,portrait.744px' : 'landscape.678px,portrait.744px'}" height="${layout === 'inverted' ? 'landscape.704px,portrait.707px' : 'landscape.660px,portrait.707px'}" bg-color="transparent" altText="${escapeXml(args.imagePrompt)}"${layout === 'default' ? ' border-radius="33px 0px 0px 33px"' : ' onEntry=""'}></lido-image>`;
  const narrationSequence = `pageNarration.speak='true';${layout === 'default' ? "arrow.visibility='visible'; arrow.addClass='flash-card-next-glowing';" : ''}arrow1.speak='true';`;

  const xml = layout === 'inverted'
    ? `<main><lido-container highlight-word-by-word="true" lang="${escapeXml(lang)}" template-id="storyTale" show-prev-button="false" show-next-button="true" id="lido-container" bg-image="${assetBase}/palStory/bgImage.png" height="1600px" width="900px" value="mainContainer4" objective="" visible="true" onInCorrect="lido-avatar.avatarAnimate='Fail'; this.sleep='2000';" onEntry="${narrationSequence}" show-check="false" is-continue-on-correct="true" exit-button-url="${assetBase}/Navbar-buttons/Close.png" prev-button-url="${assetBase}/Navbar-buttons/Previous.png" next-button-url="${assetBase}/Navbar-buttons/Next.png" speaker-button-url="${assetBase}/Navbar-buttons/NavAudio.png">
<lido-text id="arrow1" visible="false" audio="${scaffold}"></lido-text>
<lido-cell id="cell1" margin="landscape.140px 174px 0px 0px;,portrait.70px 0px 0px 0px" visible="true" layout="landscape.row,portrait.col" disable-edit="true" value="cell1" width="landscape.100%,portrait.86%" height="landscape.100%,portrait.80%" x="50px" y="50px" bg-color="${escapeXml(args.textBackgroundTextColor)}" onEntry="this.justifyContent='space-evenly'; this.borderRadius='6px'">${content}${image}</lido-cell>
<lido-pos id="pos1" disable-edit="true" value="pos1" height="350px" width="350px" x="landscape.0px, portrait.580px" y="landscape.670px, portrait.1380px" aria-hidden="true" z="1" bg-color="transparent" visible="true"><lido-avatar id="lido-avatar" disable-edit="true" height="350px" width="350px" src="${assetBase}/temp2/chimplecharacter.riv" alt-text="chimpleCharacterRive"></lido-avatar><lido-image id="shadow1" disable-edit="true" value="image1" visible="true" src="${assetBase}/temp2/Shadow.png" bg-color="transparent" width="186px" height="20px" x="77px" y="305px" alt-text="shadowImage"></lido-image></lido-pos></lido-container></main>`
    : `<main><lido-container highlight-word-by-word="true" lang="${escapeXml(lang)}" template-id="storyTale" show-prev-button="false" show-next-button="false" id="lido-container" bg-image="${assetBase}/palStory/bgImage.png" height="1600px" width="900px" value="mainContainer4" objective="" visible="true" onInCorrect="lido-avatar.avatarAnimate='Fail'; this.sleep='2000';" onEntry="${narrationSequence}" show-check="false" is-continue-on-correct="true" exit-button-url="${assetBase}/Navbar-buttons/Close.png" prev-button-url="${assetBase}/Navbar-buttons/Previous.png" next-button-url="${assetBase}/Navbar-buttons/Next.png" speaker-button-url="${assetBase}/Navbar-buttons/NavAudio.png" custom-style="#arrow { --btn-shadow-px: 0px 8px 0px; --btn-shadow-color: #9F3205; --btn-active: 4px; overflow: visible; box-sizing: border-box; border: 10px solid transparent; box-shadow: 0px 8px 0px 0px #8b310f !important; } #arrow.flash-card-next-glowing { animation: flash-card-next-attention 1.4s ease-in-out infinite; } @keyframes flash-card-next-attention { 0%, 100% { border-color: #ffc34d; filter: drop-shadow(0 0 0 rgba(255, 195, 77, 0)); } 50% { border-color: #fff1a8; filter: drop-shadow(0 0 10px rgba(255, 195, 77, 0.95)); } }">
<lido-text id="arrow1" visible="false" audio="${scaffold}"></lido-text>
<lido-cell id="cell1" margin="landscape.140px 206px 0px 0px,portrait.170px 0px 0px 0px" visible="true" layout="landscape.row,portrait.col" disable-edit="true" value="cell1" width="landscape.85%,portrait.86%" height="landscape.100%,portrait.80%" x="50px" y="50px" bg-color="${escapeXml(args.textBackgroundTextColor)}" onEntry="this.justifyContent='space-around'; this.borderRadius='33px';"><lido-image id="image1" disable-edit="false" margin="landscape.0px 0px 0px 0px,portrait.-20px 0px 0px 0px" value="image1" visible="true" src="${escapeXml(args.imageUrl)}" width="landscape.678px,portrait.744px" height="landscape.660px,portrait.707px" bg-color="transparent" altText="${escapeXml(args.imagePrompt)}" border-radius="33px 0px 0px 33px"></lido-image>${content}</lido-cell>
<lido-pos id="pos1" disable-edit="true" value="pos1" height="350px" width="350px" x="landscape.1319px, portrait.580px" y="landscape.635px, portrait.1350px" aria-hidden="true" z="1" bg-color="transparent"><lido-avatar id="lido-avatar" disable-edit="true" height="350px" width="350px" src="${assetBase}/temp2/chimplecharacter.riv" alt-text="chimpleCharacterRive"></lido-avatar></lido-pos>
<lido-cell id="arrow" layout="pos" type="click" value="cardAnswer" visible="true" x="44%" y="-44%" width="landscape.190px, portrait.398px" height="landscape.145px, portrait.190px" z="4" bg-color="#F34D08" border-radius="14px" onTouch="this.nextBtn='true';" onEntry="this.position='relative';"><lido-image visible="true" src="${assetBase}/Navbar-buttons/Next.png" width="100%" height="100%"></lido-image></lido-cell></lido-container></main>`;

  return html`<lido-home .xmlData=${xml}></lido-home>`;
};

const sampleContent = 'One night, he was really, really sad. He felt so upset because he could never finish [[counting all the stars]]. He even started to cry!';

export const Default: StoryObj = {
  args: { layout: 'default', lang: 'en', content: sampleContent, audio: '', imageUrl: 'https://aeakbcdznktpsbrfsgys.supabase.co/storage/v1/object/public/template-assets/lidoPlayerButton/colorfull.png', imagePrompt: 'story illustration', textBackgroundTextColor: '#FFFFFF', textColor: '#000000' },
  render: renderPage,
};

export const Inverted: StoryObj = {
  args: { layout: 'inverted', lang: 'en', content: sampleContent, audio: '', imageUrl: 'https://aeakbcdznktpsbrfsgys.supabase.co/storage/v1/object/public/template-assets/lidoPlayerButton/colorfull.png', imagePrompt: 'story illustration', textBackgroundTextColor: '#F5F5F5', textColor: '#000000' },
  render: renderPage,
};
