import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';

const meta: Meta = {
  title: 'Templates/missing_number_drag',
  argTypes: {
    numbers: { control: 'object' },
    missingPosition: { control: 'number' },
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

const renderMissingNumber = (args: any) => {
  const numbers = Array.isArray(args.numbers) ? args.numbers : [];
  const answer = String(args.answer ?? '');
  const missingPosition = Number(args.missingPosition ?? 1);
  const digitAudios = args.digitAudios && typeof args.digitAudios === 'object' ? args.digitAudios : {};
  const lang = escapeXml(args.lang ?? 'en');
  const objective = answer.split('').join(',');

  const questionCells = numbers.map((number: unknown, index: number) => {
    const position = index + 1;
    if (position === missingPosition) {
      const digitBoxes = [...answer].map((digit, digitIndex) =>
        `<lido-text id="drop${digitIndex}" tab-index="${digitIndex}" disable-edit="true" height="landscape.170px, portrait.125px" width="125px" visible="true" value="${escapeXml(digit)}" string="?" font-family="'Baloo Bhai 2'" font-color="black" type="drop" is-allow-only-one-drop="true" font-size="landscape.110px, portrait.100px" bg-color="transparent" disable-speak="true" onInCorrect="lido-avatar.avatarAnimate='Fail';this.sleep='2000';" onEntry="this.fontWeight='800'; this.borderRadius='10px';" border-image="${assetBase}/sequence-box/card-slot_empty.png"></lido-text>`
      ).join('');
      return `<lido-cell layout="row" visible="true" height="54%" width="25%" disable-speak="true" bg-color="orange" onEntry="this.justifyContent='center'; this.borderRadius='10px';">${digitBoxes}</lido-cell>`;
    }
    return `<lido-cell layout="row" visible="true" height="54%" width="25%" disable-speak="true" bg-color="orange" onEntry="this.justifyContent='center'; this.borderRadius='10px';"><lido-text disable-edit="true" height="landscape.170px,portrait.125px" disable-speak="true" width="125px" visible="true" value="${escapeXml(number)}" string="${escapeXml(number)}" font-family="'Baloo Bhai 2'" font-color="black" font-size="landscape.110px,portrait.100px" bg-color="transparent" onEntry="this.fontWeight='800'; this.borderRadius='10px';"></lido-text></lido-cell>`;
  }).join('');

  const drags = Array.from({ length: 10 }, (_, digit) =>
    `<lido-text id="drag${digit}" audio="${escapeXml(digitAudios[String(digit)] ?? '')}" tab-index="${digit}" height="landscape.170px, portrait.125px" width="landscape.125px, portrait.90px" visible="true" value="${digit}" string="${digit}" font-family="'Baloo Bhai 2'" font-color="black" type="drag" font-size="104px" bg-color="#FFF4CD" onEntry="this.fontWeight='800'; this.borderRadius='10px'; this.flex-shrink='0';" border-image=""></lido-text>`
  ).join('');

  const xml = `<main><lido-container lang="${lang}" template-id="quizmathMissingnumberDrag" id="lido-container" disable-speak="true" objective="${escapeXml(objective)}" tab-index="1" show-drop-border="false" is-continue-on-correct="true" is-allow-only-correct="true" value="mainContainer1" bg-image="${assetBase}/trace/Sky.png" height="100%" width="100%" bg-color="transparent" visible="true" onCorrect="lido-avatar.avatarAnimate='Success'; this.sleep='2000';" onEntry="" onInCorrect="lido-avatar.avatarAnimate='Fail'; this.sleep='2000';" drop-action="infinite-drop" show-check="false" exit-button-url="${assetBase}/Navbar-buttons/Close.png" prev-button-url="${assetBase}/Navbar-buttons/Previous.png" next-button-url="${assetBase}/Navbar-buttons/Next.png" speaker-button-url="${assetBase}/Navbar-buttons/NavAudio.png">
  <lido-cell layout="pos" id="pos1" disable-edit="true" value="pos2" height="landscape.344px,portrait.402px" width="landscape.296px,portrait.398px" x="landscape.41%, portrait.28%" y="landscape.44%, portrait.77%" aria-hidden="true" z="1" bg-color="transparent" visible="true" onEntry=""><lido-avatar id="lido-avatar" disable-edit="true" visible="true" height="100%" width="100%" src="${assetBase}/temp2/chimplecharacter.riv" alt-text="chimpleCharacterRive"></lido-avatar></lido-cell>
  <lido-cell layout="landscape.row,portrait.col" disable-speak="true" visible="true" margin="landscape.100px 0px 30px 0px, portrait.0px" height="landscape.62%,portrait.50%" width="landscape.100%,portrait.100%" bg-color="transparent" onEntry="this.justifyContent='center'; this.align-items='flex-start';" gap="10px">${questionCells}</lido-cell>
  <lido-cell layout="landscape.wrap, portrait.wrap" aria-hidden="true" visible="true" height="landscape.20%,portrait.18%" width="95%" bg-Color="transparent" margin="landscape.0px,portrait.-48px 0px 125px 42px" onEntry="this.z-index='1'; this.grid-template-columns='repeat(auto-fill, minmax(140px, auto))'; this.gridTemplateRows='repeat(auto-fit, 145px)'; this.flexWrap='wrap'; this.justify-content='center';" gap="5px" disable-speak="true">${drags}</lido-cell>
</lido-container></main>`;
  return html`<lido-home .xmlData=${xml}></lido-home>`;
};

export const Default: StoryObj = {
  args: { numbers: [3, 5, 7, 9], answer: '7', missingPosition: 3, digitAudios: {}, lang: 'en' },
  render: renderMissingNumber,
};
