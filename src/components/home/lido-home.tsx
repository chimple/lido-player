import { Component, Prop, h, State, Host, Watch, Element, getAssetPath } from '@stencil/core';
import JSZip from 'jszip';
import GameScore, {
  DragSelectedMapKey,
  DragMapKey,
  SelectedValuesKey,
  NextContainerKey,
  PrevContainerKey,
  DropLength,
  DropHasDrag,
  GameExitKey,
  LidoContainer,
  exitUrl,
  prevUrl,
  nextUrl,
  speakUrl,
  ActivityScoreKey,
  LIDO_COMMON_AUDIO_PATH,
  TemplateID,
} from '../../utils/constants';
import { dispatchActivityChangeEvent, dispatchGameCompletedEvent, dispatchGameExitEvent, dispatchPlayerErrorEvent } from '../../utils/customEvents';

import {
  calculateScale,
  getCancelBtnPopup,
  setCancelBtnPopup,
  executeActions,
  triggerPrevcontainer,
  convertUrlToRelative,
  triggerNextContainer,
  matchStringPattern,
  speakText,
  setActiveZipAssets,
  clearActiveZipAssets,
  resetGoodJobAudioTracking,
  getGoodJobAudio,
} from '../../utils/utils';

import { AudioPlayer } from '../../utils/audioPlayer';
import { generateUUIDFallback } from '../../utils/utils';
import i18next from '../../utils/i18n';
import { Timer } from '../../utils/utilsHandlers/timer';
import { startTransitionInputTracking, stopTransitionInputTracking } from '../../utils/transitionInputGuard';
const gameScore = new GameScore();

/**
 * @component LidoHome
 *
 * The `LidoHome` component renders a series of containers parsed from the provided XML data.
 * It handles navigation between containers, resets the state on page reloads or container transitions,
 * and displays progress indicators (dots) for each container.
 */
@Component({
  tag: 'lido-home',
  shadow: false,
  styleUrls: [
    './../../css/index.css',
    './../../css/fonts.css',
    './../../css/animation.css',
    './lido-home.css',
  ],
})
export class LidoHome {
  @Prop() commonAudioPath?: string = '';

  /** Boolean to show or hide navigation buttons */
  @Prop() showNav: boolean = true;

  /** Array of active container indexes to be rendered */
  @Prop() activeContainerIndexes: number[] = [];

  /** Language to apply to all texts */
  @Prop() Lang?: string = 'en';
  /**
   * XML data passed to the component, which is parsed and used to render various containers.
   */
  @Prop() xmlData: string = '';

  /**
   * Initial index of the container being displayed.
   */
  @Prop() initialIndex: number = 0;

  /**
   * Boolean that controls the playability of the game.
   */
  @Prop() canplay: boolean = true;

  /**
   * Base URL for the containers.
   */
  @Prop() baseUrl: string = '';

  /**
   * The height of the container (CSS value).
   */
  @Prop() height: string = '';

  /**
   * Custom URL for the Exit button icon.
   * Falls back to the default icon if not provided or invalid.
   */
  @Prop() exitButtonUrl: string;

  /**
   * Custom URL for the Previous button icon.
   * Falls back to the default icon if not provided or invalid.
   */
  @Prop() prevButtonUrl: string;

  /**
   * Custom URL for the Next button icon.
   * Falls back to the default icon if not provided or invalid.
   */
  @Prop() nextButtonUrl: string;

  /**
   * Custom URL for the Speaker button icon.
   * Falls back to the default icon if not provided or invalid.
   */
  @Prop() speakerButtonUrl: string;

  /**
   * URL for the avatar Rive file.
   */
  @Prop() avatarUrl: string;

  /** Unique identifier for the component instance.
   * If not provided, a UUID is generated to ensure uniqueness.
   */
  @Prop() uuid: string = generateUUIDFallback();

  /**
   * ZIP URL pointing to a package containing XML and asset files.
   */
  @Prop({ reflect: true }) zipUrl: string = '';

  /**
   * Stores the resolved navigation bar icons.
   * Each key will hold either a valid custom URL or the default ConstNavIcons URL.
   */
  @State() navBarIcons: { exit: string; prev: string; next: string; speak: string };

  @Element() el: HTMLElement;

  /**
   * Current index of the container being displayed.
   */
  @State() currentContainerIndex: number | null = this.initialIndex;

  /**
   * Tracks window resizes to force a complete unmount and remount of the container tree.
   */
  @State() resizeTrigger: number = 0;

  /**
   * Boolean that controls the visibility of the exit confirmation popup.
   * This is set to true when the user attempts to exit the game.
   */
  @State() exitFlag: boolean = false;

  /**
   * Stores the list of container-rendering functions parsed from XML.
   */
  @State() containers: (() => any)[] = [];

  /** Holds the parsed data loaded from data.json.Each object in the array represents the dynamic data
    for one XML container (matched by index).
  */
  @State() templateData: Record<string, any>[] = [];

  /** Regex used to detect placeholders in XML like {question_text}.It captures the key inside curly braces so it can be replaced
     with corresponding values from templateData during rendering.
  */
  private readonly placeholderRegex = /\{([a-zA-Z0-9_]+)\}/g;
  private extractedAssets: Record<string, string> = {};

  private handleNextContainerEvent = () => {
    this.NextContainerKey();
  };

  private handlePrevContainerEvent = () => {
    this.PrevContainerKey();
  };

  private handleChangeContainerEvent = (e: CustomEvent<{ index: number }>) => {
    this.NextContainerKey(e.detail.index);
  };

  private handleBeforeUnload = () => {
    AudioPlayer.getI().stop();
    localStorage.removeItem(ActivityScoreKey);
    // clearmemoryStorage();
  };

  private handleWindowResize = () => {
    this.scaleNavbarContainer(); // re-scale navbar on resize
    this.resizeTrigger++; // Force Stencil to view the container as a new element
    this.containers = [...this.containers]; // trigger a full re-render
  };

  private translateHomeText(key: string): string {
    const lang = this.Lang?.trim() || i18next.language || 'en';
    return i18next.getFixedT(lang)(key, { defaultValue: key }) as string;
  }
  /**
   * Event handler for transitioning to the next container in the sequence.
   * If the last container is reached, it shows a completion message.
   */
  NextContainerKey = (index?: number | undefined) => {
    if (this.uuid !== document.querySelector('lido-home')?.getAttribute('uuid')) return;

    if (index != undefined && index == this.currentContainerIndex) return;
    // Clear selected values from localStorage on container transition
    // clearmemoryStorage();

    if (index != undefined && index < this.containers.length) {
      // Move to the next container
      this.currentContainerIndex = index;
      // window.dispatchEvent(new CustomEvent('activityChange', { detail: { index: this.currentContainerIndex } }));
      dispatchActivityChangeEvent(this.currentContainerIndex);
    } else if (this.currentContainerIndex < this.containers.length - 1) {
      // Move to the next container
      this.currentContainerIndex++;
      // window.dispatchEvent(new CustomEvent('activityChange', { detail: { index: this.currentContainerIndex } }));
      dispatchActivityChangeEvent(this.currentContainerIndex);
    } else if (this.currentContainerIndex >= this.containers.length - 1) {
      // const event = new CustomEvent('gameCompleted');
      // window.dispatchEvent(event);
      localStorage.removeItem(ActivityScoreKey);
      // dispatchGameCompletedEvent();
      this.currentContainerIndex = null;
    }
    // Reset the containers array to trigger a re-render
    this.containers = [...this.containers];
    this.updateArrowVisibility();
  };

  PrevContainerKey = (index?: number | undefined) => {
    if (this.currentContainerIndex <= 0) return;

    // Clear selected values from localStorage on container transition
    // clearmemoryStorage();

    // Move to the previous container
    this.currentContainerIndex--;

    // Dispatch event to update the UI or state
    dispatchActivityChangeEvent(this.currentContainerIndex);

    // Refresh container array and update button visibility
    this.containers = [...this.containers];
    this.updateArrowVisibility();
  };

  @Watch('commonAudioPath')
  onCommonAudioPathChange(path: string) {
    this.publishCommonAudioPath(path);
  }

  /**
   * Lifecycle method that runs before the component is loaded. It sets up event listeners for transitioning
   * between containers and parses the XML data into containers.
   */
  async componentWillLoad() {
    startTransitionInputTracking();
    resetGoodJobAudioTracking(this.el);
    // Publish the current player's common-audio path before parsing XML so
    // child lido-text components cannot resolve auto-audio against the
    // previous player's global path.
    this.publishCommonAudioPath(this.commonAudioPath);

    this.navBarIcons = {
      exit: this.exitButtonUrl || exitUrl,
      prev: this.prevButtonUrl || prevUrl,
      next: this.nextButtonUrl || nextUrl,
      speak: this.speakerButtonUrl || speakUrl,
    };

    if (this.currentContainerIndex === 0) {
      localStorage.removeItem(ActivityScoreKey);
      // clearmemoryStorage();
    }

    // Listen for 'NextContainerKey' event to transition between containers
    window.addEventListener(NextContainerKey, this.handleNextContainerEvent);

    window.addEventListener(PrevContainerKey, this.handlePrevContainerEvent);

    window.addEventListener('changeContainer', this.handleChangeContainerEvent as EventListener);
    try {
      if (this.zipUrl) {
        this.xmlData = '';
        await this.extractZipAndSetBase();
        await this.loadXmlFromZip();
      }
      await this.loadTemplateData();

      const trimmed = (this.xmlData || '').trim();
      if (trimmed.includes('lido-container')) {
        this.parseXMLData(this.xmlData);
      } else {
        const finalXml = await this.decompressBrotliBase64(this.xmlData);
        this.parseXMLData(finalXml);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('[LidoHome] Unable to load lesson package', error);
      if (this.zipUrl) {
        dispatchPlayerErrorEvent({
          code: this.getZipLoadErrorCode(message),
          message,
          zipUrl: this.zipUrl,
        });
      }
    }
    // Parse the provided XML data

    // Remove stored values in localStorage when the page is about to be unloaded
    window.addEventListener('beforeunload', this.handleBeforeUnload);
  }

  private getZipLoadErrorCode(message: string): 'zip-fetch-failed' | 'zip-invalid' | 'zip-missing-index-xml' | 'zip-parse-failed' {
    if (message === 'Unable to fetch ZIP') return 'zip-fetch-failed';
    if (message.includes("Unable to find XML file 'index.xml'")) return 'zip-missing-index-xml';
    if (message.includes('Brotli decompression failed')) return 'zip-parse-failed';
    return 'zip-invalid';
  }
  private async loadTemplateData() {
    if (!this.baseUrl && !this.zipUrl) {
      return;
    }

    const candidatePaths = [this.resolveAsset('data.json')].filter(Boolean) as string[];
    for (const path of candidatePaths) {
      try {
        const resolvedPath = path.startsWith('http') || path.startsWith('blob') ? path : getAssetPath(path);
        const response = await fetch(resolvedPath);
        if (!response.ok) {
          continue;
        }

        const payload = await response.json();
        if (Array.isArray(payload)) {
          this.templateData = payload.filter(item => item && typeof item === 'object');
          if (this.templateData.length) {
            return;
          }
        }
      } catch (error) {
        console.warn(`[LidoHome] Failed to load template data from ${path}`, error);
      }
    }
  }
  private async decompressBrotliBase64(base64: string): Promise<string> {
    // Normalize payload (raw base64 / quoted / data URL / escaped newlines)
    base64 = (base64 || '')
      .trim()
      .replace(/^data:.*;base64,/, '')
      .replace(/^['"]|['"]$/g, '')
      .replace(/\\n/g, '')
      .replace(/\s+/g, '')
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    // Native Brotli first
    if ('DecompressionStream' in window) {
      try {
        const stream = new (window as any).DecompressionStream('br');
        const blob = new Blob([bytes]);
        const decompressedStream = blob.stream().pipeThrough(stream);
        const buffer = await new Response(decompressedStream).arrayBuffer();
        const decoded = new TextDecoder().decode(buffer);
        return decoded;
      } catch (nativeErr) {
        console.warn('[LidoRoot] Native Brotli unavailable, trying WASM fallback.', nativeErr);
      }
    }
    // Pure-JS fallback (no wasm asset required)
    try {
      const brotliDecodeModule = await import('brotli/dec/decode');
      const brotliDecompressBuffer = (brotliDecodeModule as any).BrotliDecompressBuffer || (brotliDecodeModule as any).default?.BrotliDecompressBuffer;
      if (typeof brotliDecompressBuffer !== 'function') {
        throw new Error('BrotliDecompressBuffer function not found in brotli/dec/decode');
      }
      const decompressedBytes = brotliDecompressBuffer(bytes) as Uint8Array;
      const decoded = new TextDecoder().decode(decompressedBytes);
      return decoded;
    } catch (fallbackErr) {
      throw new Error(`Brotli decompression failed (native + fallback): ${fallbackErr instanceof Error ? fallbackErr.message : String(fallbackErr)}`);
    }
  }

  private async extractZipAndSetBase() {
    this.revokeExtractedAssets();

    const normalizedZipPath = this.zipUrl.replace(/\\/g, '/');
    const zipUrl = normalizedZipPath.startsWith('http') || normalizedZipPath.startsWith('blob') || normalizedZipPath.startsWith('data')
      ? normalizedZipPath
      : getAssetPath(normalizedZipPath);

    const response = await fetch(zipUrl);

    if (!response.ok) {
      throw new Error('Unable to fetch ZIP');
    }

    const blob = await response.blob();

    const zip = await JSZip.loadAsync(blob);

    for (const fileName of Object.keys(zip.files)) {
      const file = zip.files[fileName];

      if (!file.dir) {
        const fileBlob = await file.async('blob');

        this.extractedAssets[fileName] = URL.createObjectURL(fileBlob);
      }
    }
    setActiveZipAssets(this.extractedAssets);
  }

  private revokeExtractedAssets() {
    for (const objectUrl of Object.values(this.extractedAssets)) {
      URL.revokeObjectURL(objectUrl);
    }
    this.extractedAssets = {};
    clearActiveZipAssets();
  }
  private async loadXmlFromZip() {
    const xmlPath = 'index.xml';
    const xmlBlobUrl = this.resolveAsset(xmlPath);
    if (!xmlBlobUrl) {
      console.warn('[LidoHome] ZIP extraction keys:', Object.keys(this.extractedAssets));
      throw new Error(`Unable to find XML file '${xmlPath}' inside ZIP`);
    }
    const response = await fetch(xmlBlobUrl);
    if (!response.ok) {
      throw new Error(`Unable to fetch XML from ZIP: ${response.statusText}`);
    }
    this.xmlData = await response.text();
  }

  private resolveAsset(path: string): string | undefined {
    // ZIP mode
    if (this.zipUrl) {
      const normalizedPath = path.replace(/^\/+/, '');
      const exactMatch = this.extractedAssets[path] || this.extractedAssets[normalizedPath];
      if (exactMatch) {
        return exactMatch;
      }

      const basename = normalizedPath.replace(/^.*\//, '');
      const matchingKey = Object.keys(this.extractedAssets).find(
        assetKey =>
          assetKey === normalizedPath ||
          assetKey === basename ||
          assetKey.endsWith(`/${normalizedPath}`) ||
          assetKey.endsWith(`/${basename}`),
      );
      return matchingKey ? this.extractedAssets[matchingKey] : undefined;
    }

    // Normal mode
    return `${this.baseUrl.replace(/\/+$/, '')}/${path}`;
  }

  @State() showDotsandbtn: boolean = false;
  componentDidLoad() {
    setTimeout(() => {
      this.showDotsandbtn = true;
    }, 10);
    this.updateArrowVisibility();

    // if (this.height == '' || this.height === '0' || this.height === '0px' || this.height === '0%') {
    this.scaleNavbarContainer();
    // } else {
    //   this.updateBackgroundImage();
    // }
    // this.currentContainerIndex = 0;

    this.handleIcons();

    window.addEventListener('resize', this.handleWindowResize);
    window.addEventListener('touchstart', this.handleWindowTouch, { passive: true });
    window.addEventListener('pointerdown', this.handleWindowPointer, { passive: true });
  }
  private publishCommonAudioPath(path?: string) {
    if (!path) return;
    const cleanPath = path.replace(/\/+$/, '');
    (window as any)[LIDO_COMMON_AUDIO_PATH] = cleanPath;

    // Dispatch a global event so LidoText knows the path is ready
    window.dispatchEvent(new Event('lidoCommonAudioPathReady'));
  }

  private async handleIcons() {
    const checkUrl = async (url?: string, containerUrl?: string, fallback?: string) => {
      // if (!url && !containerUrl) return fallback ?? false;
      if (url) return convertUrlToRelative(url);
      if (containerUrl) return convertUrlToRelative(containerUrl);
      return fallback ?? false;
      // try {
      //   let res = await fetch(url);
      //   if (res.ok && url) {
      //     return url;
      //   } else {
      //     if (!containerUrl) return fallback ?? false;
      //     res = await fetch(containerUrl);
      //     return res.ok ? containerUrl : fallback ?? false;
      //   }
      // } catch {
      //   return fallback ?? false;
      // }
    };

    const container = document.getElementById(LidoContainer) as HTMLElement;
    const containerExit = container.getAttribute('exit-button-url');
    const containerPrev = container.getAttribute('prev-button-url');
    const containerNext = container.getAttribute('next-button-url');
    const containerSpeak = container.getAttribute('speak-button-url') ?? container.getAttribute('speaker-button-url');

    this.navBarIcons = {
      exit: `${await checkUrl(this.exitButtonUrl, containerExit, exitUrl)}`,
      prev: `${await checkUrl(this.prevButtonUrl, containerPrev, prevUrl)}`,
      next: `${await checkUrl(this.nextButtonUrl, containerNext, nextUrl)}`,
      speak: `${await checkUrl(this.speakerButtonUrl, containerSpeak, speakUrl)}`,
    };
  }

  updateBackgroundImage() {
    const container = document.querySelector(LidoContainer) as HTMLElement;
    const bgImageSrc = container.getAttribute('bg-image');
    document.body.style.background = 'none';
    container.style.backgroundImage = bgImageSrc ? `url(${bgImageSrc})` : 'none';
    container.style.backgroundPosition = bgImageSrc ? `bottom` : 'none';
    setTimeout(() => {
      const navBar = document.querySelector('.lido-dot-container') as HTMLElement;
      navBar.classList.add('nav-for-lanai');
      container.append(navBar);
    }, 50);
  }
  /**
   * Lifecycle method that cleans up event listeners when the component is removed from the DOM.
   */
  disconnectedCallback() {
    stopTransitionInputTracking();
    AudioPlayer.destroyI();
    this.revokeExtractedAssets();

    window.removeEventListener(NextContainerKey, this.handleNextContainerEvent);
    window.removeEventListener('changeContainer', this.handleChangeContainerEvent as EventListener);
    window.removeEventListener(PrevContainerKey, this.handlePrevContainerEvent);
    window.removeEventListener('beforeunload', this.handleBeforeUnload);
    window.removeEventListener('resize', this.handleWindowResize);
    window.removeEventListener('touchstart', this.handleWindowTouch);
    window.removeEventListener('pointerdown', this.handleWindowPointer);
  }

  /**
   * Parses the provided XML string into an XML DOM object and extracts the containers from it.
   *
   * @param xmlData - The XML data as a string.
   */
  private parseXMLData(xmlData: string) {
    if (xmlData) {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlData, 'text/xml');
      const rootElement = xmlDoc.documentElement;

      // Parse containers from the root XML element
      this.parseContainers(rootElement);
    }
  }
  private resolveContainerData(index: number): Record<string, any> | null {
    if (!this.templateData?.length) return null;
    if (this.templateData[index]) return this.templateData[index];
    if (this.templateData.length === 1) return this.templateData[0];
    return null;
  }

  private replacePlaceholders(value: string, data: Record<string, any> | null): string {
    if (!data || !value) return value;
    return value.replace(this.placeholderRegex, (_match, key: string) => {
      const replacement = data[key];
      return replacement === undefined || replacement === null ? `{${key}}` : String(replacement);
    });
  }

  private applyDataToElement(sourceElement: Element, data: Record<string, any> | null): Element {
    if (!data) return sourceElement;

    const allElements = [sourceElement, ...Array.from(sourceElement.querySelectorAll('*'))];

    allElements.forEach(node => {
      Array.from(node.attributes).forEach(attr => {
        const replacedValue = attr.value.replace(this.placeholderRegex, (_match, key: string) => {
          const replacement = data[key];
          return replacement === undefined || replacement === null ? `{${key}}` : String(replacement);
        });

        if (replacedValue !== attr.value) {
          node.setAttribute(attr.name, replacedValue);
        }
      });
    });

    return sourceElement;
  }

  @Watch('xmlData')
  onXmlDataChange(newValue: string) {
    this.parseXMLData(newValue);
  }

  /**
   * Recursively parses an XML element and its children, converting them into corresponding Stencil components.
   *
   * @param element - The XML element to parse.
   * @returns The corresponding Stencil component with parsed props and children.
   */
  private parseElement(element: Element): any {
    const tagName = element.nodeName.toLowerCase();
    const props: { [key: string]: any } = {};

    // Extract attributes from the element and map them to props
    Array.from(element.attributes).forEach(attr => {
      props[attr.name] = attr.value;
    });

    // Recursively parse child elements
    const children = Array.from(element.childNodes)
      .map(child => {
        if (child.nodeType === 1) {
          return this.parseElement(child as Element);
        } else if (child.nodeType === 3 && child.textContent.trim() !== '') {
          return child.textContent;
        }
        return null;
      })
      .filter(Boolean);
    if (tagName === 'lido-text' && props.string) {
      props.string = this.translateHomeText(props.string);
    }

    // Map XML tags to Stencil components
    const componentMapping = {
      'lido-container': (
        <lido-container key={this.resizeTrigger} {...props} canplay={this.canplay}  {...(!this.zipUrl ? { baseUrl: this.baseUrl } : {})} height={this.height}>
          {children}
        </lido-container>
      ),
      'lido-flash-card': <lido-flash-card {...props}>{children}</lido-flash-card>,
      'lido-col': <lido-col {...props}>{children}</lido-col>,
      'lido-trace': <lido-trace {...props}>{children}</lido-trace>,
      'lido-image': <lido-image {...props}>{children}</lido-image>,
      'lido-row': <lido-row {...props}>{children}</lido-row>,
      'lido-text': <lido-text {...props}>{children}</lido-text>,
      'lido-pos': <lido-pos {...props}>{children}</lido-pos>,
      'lido-shape': <lido-shape {...props}>{children}</lido-shape>,
      'lido-wrap': <lido-wrap {...props}>{children}</lido-wrap>,
      'lido-random': <lido-random {...props}>{children}</lido-random>,
      'lido-avatar': <lido-avatar {...props}>{children}</lido-avatar>,
      'lido-cell': <lido-cell {...props}>{children}</lido-cell>,
      'lido-slide-fill': <lido-slide-fill {...props}>{children}</lido-slide-fill>,
      'lido-float': <lido-float {...props}>{children}</lido-float>,
      'lido-keyboard': <lido-keyboard {...props}>{children}</lido-keyboard>,
      'lido-math-matrix': <lido-math-matrix {...props}>{children}</lido-math-matrix>,
      'lido-balance': <lido-balance {...props}>{children}</lido-balance>,
      'lido-calculator': <lido-calculator {...props}>{children}</lido-calculator>,
      'lido-canvas': <lido-canvas {...props}>{children}</lido-canvas>,
    };

    // If the tag is known, return the corresponding Stencil component, otherwise log a warning
    if (componentMapping[tagName]) {
      return componentMapping[tagName];
    } else {
      console.warn(`Unknown tag: ${tagName}`);
      return null;
    }
  }

  /**
   * Parses the `lido-container` elements from the XML root element and stores them in the `containers` state.
   *
   * @param rootElement - The root element of the parsed XML document.
   */
  private parseContainers(rootElement: Element) {
    const containerElements = rootElement.querySelectorAll('lido-container');

    const containers = Array.from(containerElements)
      .map((container, index) => {
        if (this.activeContainerIndexes.length && !this.activeContainerIndexes.includes(index)) return;
        const dataForContainer = this.resolveContainerData(index);
        const hydratedContainer = this.applyDataToElement(container, dataForContainer);
        // Return a factory function that generates a fresh JSX node each time
        return () => this.parseElement(hydratedContainer);
      })
      .filter(Boolean); // Remove any undefined entries

    this.containers = containers;
  }

  // update arrow visibility

  private updateArrowVisibility = () => {
    if (!this.showNav) return;
    setTimeout(() => {
      const containerElement = this.el.querySelector('lido-container');
      if (!containerElement) return;
      const prevbtn = containerElement.getAttribute('show-prev-button');
      const nextbtn = containerElement.getAttribute('show-next-button');
      const rightbtn = this.el.querySelector('#lido-arrow-right') as HTMLElement;
      const leftbtn = this.el.querySelector('#lido-arrow-left') as HTMLElement;

      if (prevbtn !== 'true') {
        leftbtn.style.visibility = 'hidden';
      } else {
        leftbtn.style.visibility = 'visible';
      }

      if (nextbtn !== 'true') {
        rightbtn.style.visibility = 'hidden';
      } else {
        rightbtn.style.visibility = 'visible';
      }
    }, 100);
  };
  private areAllDropsFilled(): boolean {
    const drops = Array.from(document.querySelectorAll('[type="drop"]'));
    const drags = Array.from(document.querySelectorAll('[type="drag"]')).filter(drag => drag.getAttribute('drop-to'));

    return drops.every(drop => {
      const dropId = drop.id;
      return drags.some(drag => drag.getAttribute('drop-to') === dropId);
    });
  }

  private async btnpopup(runId: number) {
    const isStale = () => runId !== this.btnpopupRunId;
    const container = document.getElementById(LidoContainer) as HTMLElement;
    if (isStale()) return;
    if (!container || container.getAttribute('game-completed') === 'true') return;
    setCancelBtnPopup(false);
    await AudioPlayer.getI().stop();
    if (isStale()) return;
    const allele = container.querySelectorAll('*');
    const templateId = container.getAttribute(TemplateID);
    if (templateId) {
      const instructEl = this.el.querySelector(`#${templateId}`);
      if (instructEl) {
        await executeActions("this.speak='true';", instructEl as HTMLElement);
        if (isStale()) return;
      }

    }

    for (const el of Array.from(allele)) {
      if (getCancelBtnPopup() || isStale()) break;

      const tabIndex = el.getAttribute('tab-index');

      const htmlel = el as HTMLElement;

      if (tabIndex && Number(tabIndex) > 0) {
        const isVisible = (el: HTMLElement) => {
          const rect = el.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.right > 0 && rect.top < window.innerHeight && rect.left < window.innerWidth;
        };
        const type = htmlel?.getAttribute('type');

        if (htmlel && htmlel.getAttribute('disable-speak') !== 'true' &&
          // If it has type → must be visible
          ((type?.trim() && isVisible(htmlel)) ||
            // If no type → speak anyway
            !type || !type.trim())
        ) {
          await AudioPlayer.getI().play(htmlel);
        }

        if (getCancelBtnPopup() || isStale()) {
          if (this.shouldStopActiveBtnpopupAudio) {
            await AudioPlayer.getI().stop();
          }
          break;
        }

        await new Promise(resolve => setTimeout(resolve, 300));
        if (isStale()) break;
      }
    }
    if (getCancelBtnPopup() || isStale()) return;
    if (templateId === 'flashcardtemplate') {
      const flashCard = this.el.querySelector('lido-flash-card') as HTMLElement & {
        replayGoodJobAudio?: () => Promise<void>;
      };
      await flashCard?.replayGoodJobAudio?.();
      if (isStale()) return;
    }
    if (templateId === 'storyTale') {
      const pageGoodJob = container.querySelector('#arrow1') as HTMLElement | null;
      const arrowButton = container.querySelector('#arrow') as HTMLElement | null;
      arrowButton?.classList.add('flash-card-next-glowing');
      arrowButton?.style.visibility && (arrowButton.style.visibility = "visible");
      if (pageGoodJob) {
        const originalAudio = pageGoodJob.getAttribute('data-lido-original-audio')
          || pageGoodJob.getAttribute('audio')
          || undefined;
        const localizedAudio = getGoodJobAudio(pageGoodJob);
        if (localizedAudio) {
          if (!pageGoodJob.hasAttribute('data-lido-original-audio') && originalAudio) {
            pageGoodJob.setAttribute('data-lido-original-audio', originalAudio);
          }
          pageGoodJob.setAttribute('audio', localizedAudio);
        }
        await AudioPlayer.getI().play(pageGoodJob, false, undefined, originalAudio);
        if (isStale()) return;
      }
    }
    if (isStale()) return;
    if (this.areAllDropsFilled()) {
      const objectiveString = container['objective'];
      const objectiveArray = JSON.parse(container.getAttribute(SelectedValuesKey) ?? '[]') ?? [];
      const res = matchStringPattern(objectiveString, objectiveArray);
      if (res) {
        triggerNextContainer();
      }
    } else if (container.getAttribute('game-completed') === 'true') {
      triggerNextContainer();
    } else {
    }
  }

  private btnpopupRunId = 0;
  private activeBtnpopupRunId: number | null = null;
  private shouldStopActiveBtnpopupAudio = true;

  private hasAudioOnInteractionTarget(target: EventTarget | null): boolean {
    const element = target as HTMLElement | null;
    if (!element) return false;

    const hasValidAudio = (candidate: Element | null) => {
      if (!(candidate instanceof HTMLElement)) return false;
      const audioAttr = candidate.getAttribute('audio');
      return !!audioAttr && audioAttr.trim().length > 0;
    };

    if (hasValidAudio(element)) return true;
    if (hasValidAudio(element.closest('[audio]'))) return true;
    if (hasValidAudio(element.querySelector('[audio]'))) return true;

    return false;
  }

  private async cancelBtnpopupRun(shouldStopAudio: boolean = true) {
    this.btnpopupRunId++;
    this.shouldStopActiveBtnpopupAudio = shouldStopAudio;
    setCancelBtnPopup(true);
    if (shouldStopAudio) {
      await AudioPlayer.getI().stop();
    }
  }

  private handleWindowTouch = (event: TouchEvent) => {
    if (this.activeBtnpopupRunId === null) return;
    void this.cancelBtnpopupRun(this.hasAudioOnInteractionTarget(event.target));
  };

  private handleWindowPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') return;
    if (this.activeBtnpopupRunId === null) return;
    void this.cancelBtnpopupRun(this.hasAudioOnInteractionTarget(event.target));
  };

  private async handleBtnpopupClick() {
    // Invalidate any in-flight run and stop audio immediately.
    await this.cancelBtnpopupRun();

    // Start fresh run.
    const nextRunId = this.btnpopupRunId;
    setCancelBtnPopup(false);
    this.activeBtnpopupRunId = nextRunId;
    this.shouldStopActiveBtnpopupAudio = true;

    try {
      await this.btnpopup(nextRunId);
    } finally {
      if (this.activeBtnpopupRunId === nextRunId) {
        this.activeBtnpopupRunId = null;
      }
      this.shouldStopActiveBtnpopupAudio = true;
    }
  }

  popUpClick = (comment: string) => {
    const alertElement = this.el.querySelector('.lido-alert-popup');
    this.exitFlag = false;
    if (alertElement) {
      if (comment === 'exit') {
        AudioPlayer.getI().stop();
        Timer.getI().stop();
        gameScore.rightMoves = 0;
        gameScore.wrongMoves = 0;
        gameScore.totalRightMovesCount = 0;
        gameScore.totalWrongMovesCount = 0;
        localStorage.removeItem(ActivityScoreKey);
        // clearmemoryStorage();
        alertElement.remove();
        this.currentContainerIndex = 0;
        dispatchGameExitEvent();
      } else {
        alertElement.remove();
      }
    }
  };

  private scaleNavbarContainer() {
    setTimeout(() => {
      const navBar = document.querySelector('.lido-dot-container') as HTMLElement;
      if (!navBar) return;

      if ((window.innerWidth === 1600 && window.innerHeight === 900) || (window.innerWidth === 900 && window.innerHeight === 1600)) {
        const exit_and_audio_margin = document.querySelectorAll<HTMLElement>('.lido-exit-button, #main-audio');
        exit_and_audio_margin.forEach(el => {
          el.style.marginLeft = '10px';
          el.style.marginRight = '10px';
        });
      }
      if (window.innerWidth > window.innerHeight) {
        navBar.style.top = '6%';
      } else {
        navBar.style.top = '3.5%';
      }

      // Apply the scale to the navbar
      navBar.style.transform = `translate(-50%, -50%)`;
      navBar.style.visibility = 'visible';

      Array.from(navBar.children).forEach(el => {
        const item = el as HTMLElement;
        item.style.transform = `scale(${calculateScale()})`;
      });

      navBar.style.width = window.outerWidth + 'px';
    }, 500);
  }

  /**
   * Renders navigation dots for each container, indicating the progress of the user.
   * Clicking on a dot allows the user to jump to a specific container.
   */

  private renderDots() {
    const style = { pointerEvents: this.canplay ? 'none' : '' };
    return (
      <div id="lido-dot-indicator" class="lido-dot-container" style={{ visibility: 'hidden' }}>
        <div
          class="lido-exit-button popup-button"
          onClick={() => {
            this.exitFlag = true;
            AudioPlayer.getI().stop();
          }}
        // style={{ visibility: this.showNav ? 'visible' : 'hidden' }}
        >
          <lido-image src={this.navBarIcons.exit} width="stretch"></lido-image>
        </div>
        <div class="lido-btn-dot-container">
          {/* Navigation arrows and dots for container navigation */}
          <div
            id="lido-arrow-left"
            onClick={() => {
              triggerPrevcontainer();
            }}
          // style={{ visibility: this.showNav ? 'visible' : 'hidden' }}
          >
            <lido-image src={this.navBarIcons.prev} width="stretch"></lido-image>
          </div>

          {this.containers.map((_, index) => (
            <div class="parent_dots">
              <span
                class={`lido-dot ${index < this.currentContainerIndex ? 'completed' : index === this.currentContainerIndex ? 'current' : ''}`}
                onClick={() => this.jumpToContainer(index)}
                style={style}
              ></span>
            </div>
          ))}
          <div
            id="lido-arrow-right"
            onClick={event => {
              executeActions("this.nextBtn='true'", event.currentTarget as HTMLElement);
            }}
          // style={{ visibility: this.showNav ? 'visible' : 'hidden' }}
          >
            <lido-image src={this.navBarIcons.next} width="stretch" ></lido-image>
          </div>
        </div>
        <div id="main-audio" class="popup-button" onClick={() => this.handleBtnpopupClick()}>
          <lido-image visible="true" src={this.navBarIcons.speak} width="stretch" ></lido-image>
        </div>
      </div>
    );
  }

  /**
   * Jumps to a specific container based on the index of the dot clicked.
   *
   * @param index - The index of the container to jump to.
   */
  private jumpToContainer(index: number) {
    this.NextContainerKey(index);
    // this.currentContainerIndex = index;
    // this.containers = [...this.containers]; // Trigger re-render
  }

  render() {
    if (!this.xmlData) {
      // If no XML data is provided, prompt the user to provide it
      return <div>Please provide XML data.</div>;
    }

    const style = {
      userSelect: 'none', // Prevent any field selection
    };

    return (
      <Host class="lido-home" uuid={this.uuid} template-id="" index={this.currentContainerIndex} totalIndex={this.containers.length} style={style}>
        {/* Render the current container */}
        <div key={this.currentContainerIndex}>{this.containers[this.currentContainerIndex]?.()}</div>
        {/* Render navigation dots below the container */}
        {this.renderDots()}
        {/* Exit button */}
        {this.exitFlag && (
          <div class="lido-alert-parent">
            <div class="lido-alert-popup">
              <lido-cell
                class="lido-alert-content"
                visible="true"
                layout="col"
                width="340px"
                height="210px"
                bg-color="#fff"
                border-radius="16px"
                onEntry="this.box-shadow= '0 4px 8px 0 rgba(0, 0, 0, 0.25)';"
              >
                {/* onEntry="this.box-shadow= '0 4px 8px 0 rgba(0, 0, 0, 0.25)'; this.margin-bottom = ' -36px';" */}
                <lido-text
                  visible="true"
                  string={this.translateHomeText('Do you want to exit? button')}
                  width="294px"
                  height="38px"
                  class="popup-exit-text"
                  font-size="22px"
                  font-family="Baloo Bhai 2"
                  font-weight="600"
                  onEntry="this.margin-bottom =' -36px';"
                ></lido-text>
                <lido-cell visible="true" layout="row" width="294px" class="btn-cell">
                  <lido-text
                    visible="true"
                    string={this.translateHomeText('Exit button')}
                    width="92px"
                    height="53px"
                    font-size="16px"
                    margin="0px 50px 0px 0px"
                    class="popup-button"
                    onClick={() => this.popUpClick('exit')}
                    borderRadius="16px"
                    onEntry='this.color="#F34D08"; this.font-weight="600"; this.box-shadow="0 2px 0 #F34D08";'
                    fontFamily="Baloo Bhai 2"
                    font-weight="600"
                    bgColor="white"
                    border-radius="16px"
                  ></lido-text>
                  <lido-text
                    visible="true"
                    string={this.translateHomeText('Continue playing button')}
                    width="155px"
                    height="53px"
                    font-size="16px"
                    class="popup-button"
                    onClick={() => this.popUpClick('cancel')}
                    borderRadius="16px"
                    onEntry='this.color=white; this.font-weight="600"; this.box-shadow="0 2px 0 #F34D08";'
                    font-family="Baloo Bhai 2"
                    font-weight="600"
                    bgColor="#F34D08"
                    border-radius="16px"
                  ></lido-text>
                </lido-cell>
              </lido-cell>
            </div>
          </div>
        )}
      </Host>
    );
  }
}
