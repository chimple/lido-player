import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';

const meta: Meta = {
  title: 'Templates/compare_number_magnitudes',
  argTypes: {
    generatedNumbers: { control: 'object' },
    generatedAudios: { control: 'object' },
    answer: { control: 'object' },
    questionText: { control: 'text' },
    questionAudio: { control: 'text' },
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

const renderCompareNumberMagnitudes = (args: any) => {
  const generatedNumbers = Array.isArray(args.generatedNumbers) ? args.generatedNumbers : [];
  const generatedAudios = Array.isArray(args.generatedAudios) ? args.generatedAudios : [];
  const answer = Array.isArray(args.answer) ? args.answer : [];
  const questionText = escapeXml(args.questionText ?? '');
  const questionAudio = escapeXml(args.questionAudio ?? '');
  const lang = escapeXml(args.lang ?? 'en');
  const objective = answer.slice(0, 4).map((value: unknown) => String(value ?? '')).join(',');

  const drops = answer.slice(0, 4).map((value: unknown, index: number) => `
            <lido-cell layout="row" id="text${index + 2}" disable-speak="true" tab-index="${index + 2}" visible="true"
                margin="" onEntry="this.border-radius='14px';"
                height="landscape.270px,portrait.244px"
                width="landscape.270px,portrait.244px"
                bg-color="#6D8C87" type="drop" value="${escapeXml(value)}"
                is-allow-only-one-drop="true" onInCorrect="lido-avatar.avatarAnimate='Fail';this.sleep='2000';">
                <lido-text disable-speak="true" visible="true" value="${escapeXml(value)}" string=""
                    font-family="'Baloo Bhai 2'" font-color="black"
                    font-size="landscape.130px, portrait.100px"
                    onEntry="this.fontWeight='800';">
                </lido-text>
            </lido-cell>`);

  const drags = generatedNumbers.slice(0, 4).map((value: unknown, index: number) => `
            <lido-cell layout="row" id="text${index + 6}" tab-index="${index + 6}" visible="true"
                audio="${escapeXml(generatedAudios[index] ?? '')}"
                margin="" onEntry="this.border-radius='14px';"
                height="landscape.270px,portrait.244px"
                width="landscape.270px,portrait.244px"
                bg-color="orange" type="drag" value="${escapeXml(value)}">
                <lido-text id="drag-num-${index + 1}" disable-speak="true" visible="true" value="${escapeXml(value)}" string="${escapeXml(value)}"
                    font-family="'Baloo Bhai 2'" font-color="black"
                    font-size="landscape.130px, portrait.100px"
                    onEntry="this.fontWeight='800';">
                </lido-text>
            </lido-cell>`);

  const xml = `<main>
        <lido-container lang="${lang}" visible="true" disable-speak="true" template-id="quizmathCustomNumberMagnitude" id="lido-container"
            onInCorrect="lido-avatar.avatarAnimate='Fail';this.sleep='2000';"
            onCorrect="lido-avatar.avatarAnimate='Success';this.sleep='2300';"
            bg-image="${assetBase}/trace/Sky.png" objective="${escapeXml(objective)}"
            is-continue-on-correct="true" is-allow-only-correct="true"
            custom-style="#t11 {box-shadow: none !important;}"
            onEntry="question_text.speak='true'"
            exit-button-url="${assetBase}/Navbar-buttons/Close.png"
            prev-button-url="${assetBase}/Navbar-buttons/Previous.png"
            next-button-url="${assetBase}/Navbar-buttons/Next.png"
            speaker-button-url="${assetBase}/Navbar-buttons/NavAudio.png">

            <lido-cell layout="pos" id="pos1" disable-edit="true" value="pos2"
                height="landscape.328px,portrait.378px" width="landscape.284px,portrait.382px"
                x="landscape.85%, portrait.30%" y="landscape.68%, portrait.78%"
                aria-hidden="true" z="1" bg-color="transparent" visible="true" onEntry="">
                <lido-avatar id="lido-avatar" disable-edit="true" visible="true" height="100%" width="100%"
                    src="${assetBase}/temp2/chimplecharacter.riv" alt-text="chimpleCharacterRive">
                </lido-avatar>
            </lido-cell>

            <lido-cell layout="landscape.row, portrait.col" disable-speak="true" visible="true"
                margin="landscape.156px 0px 0px -154px,portrait.-168px 0px 0px 0px"
                onEntry="this.border-radius='26px';" height="landscape.390px,portrait.42%"
                width="landscape.86%,portrait.100%" bg-color="transparent">

                <lido-cell visible="true" id="question_text" tab-index="111"
                    margin="landscape.0px,portrait.0px"
                    onEntry="this.border-radius='40px';this.display='flex'; this.boxShadow='0px 10px #f34d08'; this.justifyContent='center'; this.border='4px solid #f34d08';"
                    height="136px" width="landscape.136px,portrait.34%"
                    onTouch="this.speak='true'; this.transition='box-shadow 0.2s ease-in-out, transform 0.2s ease-in-out';"
                    string="${questionText}" font-color="transparent" font-size="1px"
                    audio="${questionAudio}" bg-color="white">
                    <lido-image visible="true" src="${assetBase}/Navbar-buttons/NavAudio.png" width="auto"></lido-image>
                </lido-cell>

                <lido-cell layout="row" visible="true" margin="" disable-speak="true"
                    onEntry="this.border-radius='26px';" height="landscape.100%,portrait.50%"
                    width="landscape.50%,portrait.100%" bg-color="transparent">
                    ${drops.slice(0, 2).join('')}
                </lido-cell>
                <lido-cell layout="row" visible="true" margin="" disable-speak="true"
                    onEntry="this.border-radius='26px';" height="landscape.100%,portrait.50%"
                    width="landscape.50%,portrait.100%" bg-color="transparent">
                    ${drops.slice(2, 4).join('')}
                </lido-cell>
            </lido-cell>

            <lido-cell layout="landscape.row, portrait.col" disable-speak="true" visible="true"
                margin="landscape.-46px 0px 0px -124px,portrait.0"
                onEntry="this.border-radius='26px';" height="landscape.390px,portrait.35%"
                width="landscape.86%,portrait.100%" bg-color="transparent">
                <lido-cell layout="row" visible="true" margin="" disable-speak="true"
                    onEntry="this.border-radius='26px';" height="landscape.100%,portrait.50%"
                    width="landscape.50%,portrait.100%" bg-color="transparent">
                    ${drags.slice(0, 2).join('')}
                </lido-cell>
                <lido-cell layout="row" visible="true" margin="" disable-speak="true"
                    onEntry="this.border-radius='26px';" height="landscape.100%,portrait.50%"
                    width="landscape.50%,portrait.100%" bg-color="transparent">
                    ${drags.slice(2, 4).join('')}
                </lido-cell>
            </lido-cell>
        </lido-container>
    </main>`;

  return html`<lido-home .xmlData=${xml}></lido-home>`;
};

export const Default: StoryObj = {
  args: {
    generatedNumbers: [3, 7, 2, 9],
    generatedAudios: ['', '', '', ''],
    answer: [2, 3, 7, 9],
    questionText: 'Drag and drop the numbers to arrange them from smallest to largest.',
    questionAudio: '',
    lang: 'en',
  },
  render: renderCompareNumberMagnitudes,
};
