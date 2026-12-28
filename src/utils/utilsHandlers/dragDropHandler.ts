
import { calculateScale, countPatternWords, buildDragSelectedMapFromDOM, getSortedValuesArrayFromMap, executeActions, handleShowCheck, handlingElementFlexibleWidth, onActivityComplete, storingEachActivityScore, calculateScore } from '../utils';
import { placeDragOnBalancePlate, updateBalanceOnDrop } from './lidoBalanceHandler';
import { AudioPlayer } from '../audioPlayer';
import { DragSelectedMapKey, DragMapKey, DropHasDrag, DropLength, SelectedValuesKey, DropMode, DropToAttr, DropTimeAttr, LidoContainer, DropAction,NextContainerKey, LIDO_INTERACTION_CLEANUP_EVENT } from '../constants';
import { dispatchElementDropEvent } from '../customEvents';
import { highlightElement, removeHighlight } from './highlightHandler';
import { dragDropAnimation } from './animationHandler';

const isBlenderTemplate = (container: HTMLElement): boolean =>
  container?.getAttribute('template-id') === 'blender';

const FITB_ORIGINAL_STYLE = 'data-fitb-original-style';
const FITB_SENTENCE_STYLE = 'data-fitb-sentence-style';

/** FITB uses stretch drops inside a ruby/flex sentence. Other stretch templates
 * (create-sentence, picture-clues, spell-door, etc.) must retain their old path. */
export const isFitbDrop = (drop: HTMLElement, container?: HTMLElement): boolean => {
  if (!drop || drop.getAttribute('drop-attr')?.toLowerCase() !== DropMode.Stretch) return false;

  const activity = container ?? (document.getElementById(LidoContainer) as HTMLElement);
  const templateId = activity?.getAttribute('template-id')?.toLowerCase();
  if (templateId && ['fitb', 'fill-up', 'fillup', 'fill-in-the-blanks'].includes(templateId)) return true;
  if (drop.hasAttribute('fitb') || drop.getAttribute('data-template')?.toLowerCase() === 'fitb') return true;

  const sentence = drop.parentElement;
  const entry = sentence?.getAttribute('onEntry')?.toLowerCase() ?? '';
  const display = sentence ? window.getComputedStyle(sentence).display : '';
  return !!sentence && (display === 'ruby' || entry.includes("display='ruby'") || entry.includes('display="ruby"'));
};

const getFitbSentence = (drop: HTMLElement): HTMLElement | null => {
  const sentence = drop.parentElement;
  return sentence && sentence.querySelector("[type='drop'][drop-attr='stretch'], [type='drop'][dropAttr='stretch']")
    ? sentence
    : null;
};

export const prepareFitbSentence = (drop: HTMLElement): void => {
  const sentence = getFitbSentence(drop);
  if (!sentence || sentence.hasAttribute(FITB_SENTENCE_STYLE)) return;
  sentence.setAttribute(FITB_SENTENCE_STYLE, sentence.style.cssText);
  sentence.style.display = 'flex';
  sentence.style.flexWrap = 'wrap';
  sentence.style.whiteSpace = 'normal';
};

export const reserveFitbDropSize = (drop: HTMLElement, drag: HTMLElement): void => {
  if (!drop.hasAttribute(FITB_ORIGINAL_STYLE)) {
    drop.setAttribute(FITB_ORIGINAL_STYLE, drop.style.cssText);
  }
  const rect = drag.getBoundingClientRect();
  const width = drag.offsetWidth || rect.width;
  const height = drag.offsetHeight || rect.height;
  if (width) drop.style.width = `${width}px`;
  if (height) drop.style.height = `${height}px`;
};

export const restoreFitbDropStyle = (drop: HTMLElement): void => {
  const originalStyle = drop.getAttribute(FITB_ORIGINAL_STYLE);
  if (originalStyle !== null) drop.style.cssText = originalStyle;
  drop.removeAttribute(FITB_ORIGINAL_STYLE);
};

export const repositionFitbDroppedAnswers = (container: HTMLElement): void => {
  container.querySelectorAll<HTMLElement>(`[${DropToAttr}]`).forEach(drag => {
    const drop = document.getElementById(drag.getAttribute(DropToAttr) ?? '') as HTMLElement | null;
    if (drop && isFitbDrop(drop, container)) animateDragToTarget(drag, drop, container);
  });
};

export const restoreFitbSentenceStyleIfEmpty = (container: HTMLElement): void => {
  const sentence = container.querySelector<HTMLElement>(`[${FITB_SENTENCE_STYLE}]`);
  if (!sentence || sentence.querySelector(`[${DropToAttr}]`)) return;
  const originalStyle = sentence.getAttribute(FITB_SENTENCE_STYLE) ?? '';
  sentence.style.cssText = '';
  sentence.style.cssText = originalStyle;
  sentence.removeAttribute(FITB_SENTENCE_STYLE);
};
export function buildDropHasDragFromDOM(): Record<string, { drop: string; isFull: boolean }> {
  const dropHasDrag: Record<string, { drop: string; isFull: boolean }> = {};

  const dropElements = document.querySelectorAll<HTMLElement>("[type='drop']");

  dropElements.forEach(drop => {
    const tabIndex = drop.getAttribute("tab-index") || drop.id; 
    const assignedDrag = document.querySelector<HTMLElement>(`[${DropToAttr}="${drop.id}"]`);

    const isFull = !!assignedDrag;
    drop.setAttribute("is-full", String(isFull));

    dropHasDrag[tabIndex] = {
      drop: drop.id,
      isFull
    };
  });

  return dropHasDrag;
}

// Function to get the scale of an element
export const getElementScale = (el: HTMLElement): number => {
  el.style.animation = 'unset';
  const transform = window.getComputedStyle(el).transform;
  if (transform === 'none') {
    return 1; // No scaling
  } else {
    const matrix = transform.match(/matrix\(([^)]+)\)/);
    if (matrix) {
      const matrixValues = matrix[1].split(', ');
      const scaleX = parseFloat(matrixValues[0]);
      return scaleX; // Assuming uniform scaling (same scale in X and Y)
    }
  }
  return 1; // Fallback to no scaling
};

export function enableOptionArea(element: HTMLElement) {
  const children = Array.from(element.children);
  children.forEach(child => {
    child.classList.add('drag-element');
  });
}

let isDraggingDisabled = false;

type CleanupElement = HTMLElement & {
  __lidoDragCleanup?: () => void;
};

export const setDraggingDisabled = (disabled: boolean) => {
  
  isDraggingDisabled = disabled;
};
export const getDraggingDisabled = () => isDraggingDisabled;
export function enableDraggingWithScaling(element: HTMLElement): void {
  const cleanupElement = element as CleanupElement;
  cleanupElement.__lidoDragCleanup?.();

  let isDragging = false;
  let isClicked = false;
  let startX = 0;
  let startY = 0;
  let initialX = 0;
  let initialY = 0;
  let clone: HTMLElement | null = null;
  let duplicateElement: HTMLElement = null;
  let mutationFlag = false;
  let pendingMoveFrame: number | null = null;
  let latestClientX = 0;
  let latestClientY = 0;
  let hasPendingMove = false;
  let touchTransformUpdated = false;
  let touchDragScale = 1;
  let touchDragScaleY = 1;
  let touchOffsetX = 0;
  let touchOffsetY = 0;
  let touchStartElementLeft = 0;
  let touchStartElementTop = 0;
  let touchStartRect: DOMRect | null = null;
  let isTouchDragging = false;

  // Fetch the container element
  const container = document.getElementById(LidoContainer) as HTMLElement;
  if (!container) {
    console.error(`Container with ID "container" not found.`);
    return;
  }
  if(container.getAttribute("canplay") === "false")return;

  handlingElementFlexibleWidth(element, 'drag');

  let verticalDistance;
  let horizontalDistance;
  let dragingElementTransform;

  const getContainerScale = () => {
    const transform = window.getComputedStyle(container).transform;
    const matrix3dMatch = transform.match(/matrix3d\(([^)]+)\)/);
    const matrixMatch = transform.match(/matrix\(([^)]+)\)/);

    if (matrix3dMatch) {
      const values = matrix3dMatch[1].split(',').map(value => parseFloat(value.trim()));
      return {
        scaleX: Math.sqrt(values[0] ** 2 + values[1] ** 2) || 1,
        scaleY: Math.sqrt(values[4] ** 2 + values[5] ** 2) || 1,
      };
    }

    if (matrixMatch) {
      const values = matrixMatch[1].split(',').map(value => parseFloat(value.trim()));
      return {
        scaleX: Math.sqrt(values[0] ** 2 + values[1] ** 2) || 1,
        scaleY: Math.sqrt(values[2] ** 2 + values[3] ** 2) || 1,
      };
    }

    return { scaleX: 1, scaleY: 1 };
  };

  const updateTouchDragScale = () => {
    if (isTouchDragging) {
      const { scaleX, scaleY } = getContainerScale();
      touchDragScale = scaleX;
      touchDragScaleY = scaleY;
    }
  };

  const onStart = (event: MouseEvent | TouchEvent): void => {
    if(container && container.getAttribute("game-completed") === "true") return;

    dragingElementTransform = element.style.transform    
    
    if (isDraggingDisabled) {
      isDragging = false;
      return;
    }
    AudioPlayer.getI().stop();
    removeHighlight(element);
    isDragging = true;
    isClicked = true;

    if (event instanceof MouseEvent) {
      startX = event.clientX;
      startY = event.clientY;
      touchStartRect = null;
    } else {
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
      isTouchDragging = true;
      touchStartRect = element.getBoundingClientRect();
      touchOffsetX = startX - touchStartRect.left;
      touchOffsetY = startY - touchStartRect.top;
      touchStartElementLeft = touchStartRect.left;
      touchStartElementTop = touchStartRect.top;
      const { scaleX, scaleY } = getContainerScale();
      touchDragScale = scaleX;
      touchDragScaleY = scaleY;
      element.style.willChange = 'transform';
      window.addEventListener('resize', updateTouchDragScale);
    }

    // Apply dragging styles to the element
    element.style.opacity = '1';
    element.style.cursor = 'grabbing';

    if (element.getAttribute('dropAttr')?.toLowerCase() === DropMode.Diagonal) {
      const computedStyle = window.getComputedStyle(element);
      const rect = touchStartRect || element.getBoundingClientRect();
      if (!clone) {
        clone = element.cloneNode(true) as HTMLElement;
        clone.style.left = `${rect.left}px`;
        clone.style.top = `${rect.top}px`;
        clone.style.width = `${rect.width}px`;
        clone.style.height = `${rect.height}px`;
        clone.style.transform = computedStyle.transform;
        clone.style.zIndex = '0';
        clone.setAttribute('visible', 'true');
        clone.classList.add('cloned-element');
        document.body.appendChild(clone);
      }
    }

    // for infinite drop functionality
    if (element.getAttribute('dropAttr')?.toLowerCase() === DropMode.InfiniteDrop) {
      const imgElement = element.querySelector('img');
      const src = imgElement?.getAttribute('src');
      const computedStyle = window.getComputedStyle(element);
      const rect = touchStartRect || element.getBoundingClientRect();
      if (!duplicateElement) {
        duplicateElement = element.cloneNode(false) as HTMLElement;
        duplicateElement.setAttribute('src', src);
        duplicateElement.setAttribute('value', element.getAttribute('value'));
        duplicateElement.setAttribute('visible', 'true');
        duplicateElement.style.left = `${rect.left}px`;
        duplicateElement.style.top = `${rect.top}px`;
        duplicateElement.style.width = `${rect.width}px`;
        duplicateElement.style.height = `${rect.height}px`;
        duplicateElement.style.transform = computedStyle.transform;
        duplicateElement.style.position = 'absolute';
        duplicateElement.style.zIndex = '0';
        duplicateElement.style.pointerEvents = "";
        element.style.zIndex = '100';
        document.body.appendChild(duplicateElement);
      }

      // remove all dropped element with same value at click start
      if (element.getAttribute('droppedelement')) {
        const dropAttrValue = element.getAttribute('droppedelement');
        const elementsToRemove = document.querySelectorAll(`body > [droppedelement="${dropAttrValue}"]`);
        elementsToRemove.forEach(el => el.remove());
      }
    }

    // Parse the current transform values at the start of each drag
    const transform = window.getComputedStyle(element).transform;
    if (transform !== 'none') {
      const matrix = transform.match(/matrix\(([^)]+)\)/);
      if (matrix) {
        const matrixValues = matrix[1].split(', ');

        initialX = parseFloat(matrixValues[4]);
        initialY = parseFloat(matrixValues[5]);
      }
    } else {
      initialX = 0;
      initialY = 0;
    }
    if (mutationFlag) {
      const rect1 = container.getBoundingClientRect();
      const rect2 = element.getBoundingClientRect();
      verticalDistance = rect1.top - rect2.top;
      horizontalDistance = rect1.left - rect2.left;
    }

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onEnd);
    document.addEventListener('touchmove', onMove);
    document.addEventListener('touchend', onEnd);
  };

  const observer = new MutationObserver(mutationsList => {
    for (const mutation of mutationsList) {
      if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
        const rect1 = container.getBoundingClientRect();
        const rect2 = element.getBoundingClientRect();
        verticalDistance = rect1.top - rect2.top;
        horizontalDistance = rect1.left - rect2.left;
      }

      if (mutation.type === 'childList') {
        if (mutation.removedNodes.length > 0 && mutation.addedNodes.length > 0) {
          mutationFlag = true;
        }
      }
    }
  });

  // Configure the observer to watch for attribute changes
  const observerConfig = {
    childList: true,
    attributes: true, // Monitor attribute changes
    attributeFilter: ['style'], // Only observe changes to the 'style' attribute
  };

  // Start observing the element
  observer.observe(container, observerConfig);

  const setOpacityIfChanged = (target: HTMLElement, value: string) => {
    if (target.style.opacity !== value) {
      target.style.opacity = value;
    }
  };

  const processMove = (): void => {
    pendingMoveFrame = null;
    if (!isDragging || !hasPendingMove) return;
    hasPendingMove = false;
    const deferTouchDropValidation = touchTransformUpdated;
    if (isDraggingDisabled) {
      isDragging = false;
      touchTransformUpdated = false;
      return;
    }
    element.style.transition = 'none';
    if (!touchTransformUpdated) {
      const containerScale = calculateScale();
      const dx = (latestClientX - startX) / containerScale;
      const dy = (latestClientY - startY) / containerScale;

      // Calculate the new position considering scaling
      const newLeft = initialX + dx;
      const newTop = initialY + dy;

      // Apply transform with translation without boundaries
      element.style.transform = `translate(${newLeft}px, ${newTop}px)`;
    }
    touchTransformUpdated = false;
    if (deferTouchDropValidation) return;

    // Check for overlaps and highlight only the most overlapping element
    let mostOverlappedElement: HTMLElement = findMostoverlappedElement(element, 'drop');

    const allElements = document.querySelectorAll<HTMLElement>("[type='drop']");
    const dropObject = buildDragSelectedMapFromDOM();
    const storedTabIndexes = Object.keys(dropObject).map(Number);

    // Reset styles for all elements
    allElements.forEach(otherElement => {
      if (storedTabIndexes.includes(JSON.parse(otherElement.getAttribute('tab-index')))) {
        if (!(element.getAttribute('dropAttr')?.toLowerCase() === DropMode.Diagonal) && !isBlenderTemplate(container)) {
          if (otherElement) {
            setOpacityIfChanged(otherElement, "0.3")
          } 
        }
        if(otherElement !== mostOverlappedElement){
          setOpacityIfChanged(otherElement, "1")
        }
      } else {
        if (otherElement) {
          setOpacityIfChanged(otherElement, "1")
        }
      }
    });
    // Apply styles only to the most overlapped element
    if (mostOverlappedElement) {
      if (mostOverlappedElement.tagName.toLowerCase() === 'lido-text') {
        // mostOverlappedElement.style.border = '2px dashed #ff0000'; // Red dashed border
        // mostOverlappedElement.style.backgroundColor = 'rgba(255, 0, 0, 0.1)'; // Light red background
        setOpacityIfChanged(mostOverlappedElement, "0.3")
      } else {
        if(!document.getElementById('unitsDrop') || !document.getElementById('tensDrop') || !document.getElementById('hundredsDrop')) {
        setOpacityIfChanged(mostOverlappedElement, '0.3');
        }
      }
    }
  };

  const onMove = (event: MouseEvent | TouchEvent): void => {
    if (!isDragging) return;
    if (isDraggingDisabled) {
      isDragging = false;
      return;
    }

    if (event instanceof MouseEvent) {
      touchTransformUpdated = false;
      latestClientX = event.clientX;
      latestClientY = event.clientY;
    } else {
      const touch = event.touches[0];
      if (!touch) return;
      latestClientX = touch.clientX;
      latestClientY = touch.clientY;
    }

    if (!(event instanceof MouseEvent)) {
      element.style.transition = 'none';
      const desiredLeft = latestClientX - touchOffsetX;
      const desiredTop = latestClientY - touchOffsetY;
      const dx = (desiredLeft - touchStartElementLeft) / touchDragScale;
      const dy = (desiredTop - touchStartElementTop) / touchDragScaleY;
      const newLeft = initialX + dx;
      const newTop = initialY + dy;
      element.style.transform = `translate3d(${newLeft}px, ${newTop}px, 0)`;
      touchTransformUpdated = true;
    }

    isClicked = false;
    if (event instanceof MouseEvent) {
      hasPendingMove = true;
      if (pendingMoveFrame === null) {
        pendingMoveFrame = requestAnimationFrame(processMove);
      }
    }
  };

  let lastOverlappedElement: HTMLElement | null = null;
  const removeDocumentDragListeners = () => {
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onEnd);
    document.removeEventListener('touchmove', onMove);
    document.removeEventListener('touchend', onEnd);
  };

  const flushPendingMove = (): void => {
    if (pendingMoveFrame === null) return;
    cancelAnimationFrame(pendingMoveFrame);
    processMove();
  };

  const onEnd = (endEv): void => {
    flushPendingMove();
    isDragging = false;
    isTouchDragging = false;
    element.style.willChange = '';
    window.removeEventListener('resize', updateTouchDragScale);
    removeDocumentDragListeners();
    if (isClicked) {
      if (clone) {
        clone.remove();
        clone = null;
      }
      element.style.opacity = '1';
      return;
    }

    // Reset styles when dragging ends
    element.style.opacity = '';
    element.style.cursor = 'move';

    // Reset overlapping styles from all elements
    const allElements = document.querySelectorAll<HTMLElement>("[type='drop']");
    const dropObject = buildDragSelectedMapFromDOM();
    const storedTabIndexes = Object.keys(dropObject).map(Number);

    allElements.forEach(otherElement => {
      if (storedTabIndexes.includes(JSON.parse(otherElement.getAttribute('tab-index')))) {
        if (!(element.getAttribute('dropAttr')?.toLowerCase() === DropMode.Diagonal)) {
          setOpacityIfChanged(otherElement, '1');
        }
      } else {
        if (otherElement) {
          setOpacityIfChanged(otherElement, '1');
        }
      }
    });

    // Check for overlaps and log the most overlapping element
    let mostOverlappedElement: HTMLElement | null = findMostoverlappedElement(element, 'drop');
    if(!mostOverlappedElement){
      // build current selection/drop maps so reset logic can update counts correctly
      const selectedValueData = container.getAttribute(SelectedValuesKey) ?? "[]";
      const dragSelectedData = JSON.stringify(buildDragSelectedMapFromDOM());
      const dropSelectedDataObject = buildDragSelectedMapFromDOM();
      const dropSelectedData = JSON.stringify(dropSelectedDataObject);
      const dropHasDrag = buildDropHasDragFromDOM();

      handleResetDragElement(element, mostOverlappedElement, dropHasDrag, null, dragSelectedData, dropSelectedData);
      return;
    }
    element.style.pointerEvents = 'none'; // Disable pointer events on drag element to prevent interference during drop handling
    (mostOverlappedElement as HTMLElement).style.pointerEvents = 'none';

    if(mostOverlappedElement.id === element.getAttribute("drop-to")){
      element.style.transform = dragingElementTransform
    } else {
      onElementDropComplete(element, mostOverlappedElement);
    }
    
    if(isBlenderTemplate(container) && element && mostOverlappedElement){
      const allElements = document.querySelectorAll(`*`);
      allElements.forEach(el => {
        removeHighlight(el as HTMLElement);
      });
      mostOverlappedElement.classList.add("highlight-element");
    }
    executeActions("this.updateCountBlender='true'",container);
    setTimeout(() => {
      element.style.pointerEvents = '';
      (mostOverlappedElement as HTMLElement).style.pointerEvents = '';
    }, 1000)
    // element.style.pointerEvents = ''; // Re-enable pointer events on drag element after drop handling

    if (element.getAttribute('dropAttr')?.toLowerCase() === DropMode.Diagonal) {
      if (mostOverlappedElement) {
        if (element) {
          element.classList.add('diagonal-drop');
          mostOverlappedElement.classList.add('diagonal-target');
          lastOverlappedElement = mostOverlappedElement;
        }
      } else {
        if (lastOverlappedElement) {
          lastOverlappedElement.classList.remove('diagonal-target');
          lastOverlappedElement = null;
        }

        element?.classList.remove('diagonal-drop');

        element.style.transform = `translate(0, 0)`; // drop to original position
        if (clone) {
          clone.remove();
          clone = null;
        }
      }
    }

    // if (element.getAttribute('dropAttr')?.toLowerCase() === DropMode.Stretch) {
    //   const computedStyle = window.getComputedStyle(element);
    //   mostOverlappedElement.style.width = computedStyle.width;
    // }

    if (element.getAttribute('dropAttr')?.toLowerCase() === DropMode.InfiniteDrop) {
      if (mostOverlappedElement) {
        mostOverlappedElement.style.opacity = '0';
      }

      if (element.getAttribute('value')) {
        element.setAttribute('droppedElement', `${element.getAttribute('value')}-dropped`);
      }
    }
  };
  const onClick = () => {
    if (isClicked) {
      
      if(container && container.getAttribute("game-completed") === "true") return;
      onClickDropOrDragElement(element, 'drag');
    }
  };

  const cleanup = () => {
    isDragging = false;
    isTouchDragging = false;
    element.style.willChange = '';
    window.removeEventListener('resize', updateTouchDragScale);
    if (pendingMoveFrame !== null) {
      cancelAnimationFrame(pendingMoveFrame);
      pendingMoveFrame = null;
    }
    hasPendingMove = false;
    touchTransformUpdated = false;
    observer.disconnect();
    removeDocumentDragListeners();
    element.removeEventListener('mousedown', onStart);
    element.removeEventListener('touchstart', onStart);
    element.removeEventListener('click', onClick);
    element.removeEventListener(LIDO_INTERACTION_CLEANUP_EVENT, cleanup);
    clone?.remove();
    clone = null;
    if (cleanupElement.__lidoDragCleanup === cleanup) {
      delete cleanupElement.__lidoDragCleanup;
    }
  };

  cleanupElement.__lidoDragCleanup = cleanup;

  // Initialize draggable element styles
  element.style.cursor = 'move';
  element.style.transform = 'translate(0, 0)'; // Initialize transform for consistent dragging
  element.classList.add('drag-element');
  element.addEventListener('mousedown', onStart);
  element.addEventListener('touchstart', onStart);
  element.addEventListener('click', onClick);
  element.addEventListener(LIDO_INTERACTION_CLEANUP_EVENT, cleanup);
}

export const findMostoverlappedElement = (element: HTMLElement, type: string) => {
  const elementRect = element.getBoundingClientRect();
  const allElements = document.querySelectorAll<HTMLElement>(`[type="${type}"]`);

  let mostOverlappedElement: HTMLElement | null = null;
  let maxOverlapArea = 0;

  allElements.forEach(otherElement => {
    if (otherElement === element) return;
    const otherRect = otherElement.getBoundingClientRect();

    const overlapWidth = Math.max(0, Math.min(elementRect.right, otherRect.right) - Math.max(elementRect.left, otherRect.left));
    const overlapHeight = Math.max(0, Math.min(elementRect.bottom, otherRect.bottom) - Math.max(elementRect.top, otherRect.top));
    const overlapArea = overlapWidth * overlapHeight;

    if (overlapArea === 0) return;

    if (type === 'slide') {
      const elementArea = elementRect.width * elementRect.height;
      const otherArea = otherRect.width * otherRect.height;
      const minRequiredOverlap = Math.min(elementArea, otherArea) * 0.1;

      if (overlapArea >= minRequiredOverlap && overlapArea > maxOverlapArea) {
        maxOverlapArea = overlapArea;
        mostOverlappedElement = otherElement;
      }
    } else if (overlapArea > maxOverlapArea) {
      maxOverlapArea = overlapArea;
      mostOverlappedElement = otherElement;
    }
  });

  return mostOverlappedElement;
};
export function animateDragToTarget(dragElement: HTMLElement, targetElement: HTMLElement, container: HTMLElement, transition: string = 'transform 0.5s ease'): void {
  if (!targetElement || !dragElement || !container) return;
  const dropRect = targetElement.getBoundingClientRect();
  const dragRect = dragElement.getBoundingClientRect();
  const style = window.getComputedStyle(dragElement);
  const matrix = new DOMMatrixReadOnly(style.transform);
  const currentX = matrix.m41 || 0;
  const currentY = matrix.m42 || 0;

  const dx = dropRect.left - dragRect.left;
  const dy = dropRect.top - dragRect.top;

  const finalX = currentX + dx * (1 / calculateScale());
  const finalY = currentY + dy * (1 / calculateScale());

  dragElement.style.transition = 'transform 1s ease';
  dragElement.style.transform = `translate(${finalX}px, ${finalY}px)`;
}
export async function handleResetDragElement(
  dragElement: HTMLElement,
  dropElement: HTMLElement,
  dropHasDrag: Record<string, { drop: string; isFull: boolean }>,
  selectedValueData?: string,
  dragSelectedData?: string,
  dropSelectedData?: string,
): Promise<void> {
  dragElement.classList.remove('dropped');
  const container = document.getElementById(LidoContainer) as HTMLElement;
  const cloneArray = container.querySelectorAll(`#${dragElement.id}`);
  const balanceHome = (dragElement as HTMLElement & { __lidoBalanceHome?: HTMLElement }).__lidoBalanceHome;
  const cloneDragElement = (balanceHome?.isConnected ? balanceHome : Array.from(cloneArray).find(item => dragElement !== item && !item.classList.contains('dropped'))) as HTMLElement;
  dragElement.style.transition = 'transform 0.5s ease';

  if (cloneDragElement) {
    animateDragToTarget(dragElement, cloneDragElement, container);
    setTimeout(() => {
      if (container.getAttribute('drop-action') === DropAction.InfiniteDrop) {
        dragElement.removeAttribute('hasDummy');
        dragElement.style.width = cloneDragElement.style.width;
        dragElement.style.height = cloneDragElement.style.height;
      } else {
        cloneDragElement.style.width = dragElement.style.width;
        cloneDragElement.style.height = dragElement.style.height;
      }

      dragElement.style.transform = 'translate(0,0)';
      dragElement.style.position = 'unset';
      cloneDragElement.replaceWith(dragElement);
      delete (dragElement as HTMLElement & { __lidoBalanceHome?: HTMLElement }).__lidoBalanceHome;
    }, 500);
  } else {
    dragElement.style.transform = 'translate(0,0)';
  }
  let currentDrop = dragToDropMap.get(dragElement);
  if (currentDrop) {
    dragToDropMap.delete(dragElement);

    updateDropBorder(currentDrop);
    if (isFitbDrop(currentDrop, container)) {
      restoreFitbDropStyle(currentDrop);
    } else if (currentDrop?.getAttribute('drop-attr')?.toLowerCase() === DropMode.Stretch) {
      const originalWidth = currentDrop.getAttribute('data-original-width');

      if (originalWidth) {
        currentDrop.style.width = originalWidth;

        currentDrop.removeAttribute('data-original-width');
      } else {
        currentDrop.style.width = '';
        currentDrop.removeAttribute('data-original-width');
      }
    }

    let prevDropItem = Object.values(dropHasDrag).find(item => document.getElementById(item.drop) === currentDrop);
    if (prevDropItem) {
      prevDropItem.isFull = false;
      highlightElement()
      // container.setAttribute(DropHasDrag, JSON.stringify(dropHasDrag));
      const dropEl = document.getElementById(prevDropItem.drop);
      if (dropEl) {
        dropEl.removeAttribute('is-full');
      }
    }
    dragToDropMap.delete(dragElement);
  }

  if (selectedValueData) {
    // Instead of filtering stale selectedValueData, rebuild selected values from DOM
    const rebuiltMap = buildDragSelectedMapFromDOM();
    const sortedValues = getSortedValuesArrayFromMap(rebuiltMap);
    container.setAttribute(SelectedValuesKey, JSON.stringify(sortedValues));
  }
  if (dragSelectedData) {
    let dragSelected = JSON.parse(dragSelectedData);
    const dragPreDropElement = container.querySelector(`#${dragElement.getAttribute(DropToAttr)}`);
    if (dragPreDropElement) {
      delete dragSelected[dragPreDropElement.getAttribute('tab-index')];
    }

  //  container.setAttribute(DragSelectedMapKey, JSON.stringify(dragSelected));
    dragElement.removeAttribute(DropToAttr);
    updateDropBorder(currentDrop);
    // rebuild counts & balance after removing mapping
    const rebuiltMap2 = buildDragSelectedMapFromDOM();
    const sortedValues2 = getSortedValuesArrayFromMap(rebuiltMap2);
    if(sortedValues2 && sortedValues2.length > 0){
        container.setAttribute(SelectedValuesKey, JSON.stringify(sortedValues2));
    } else {
      container.removeAttribute(SelectedValuesKey)
    }
    updateBalanceOnDrop(dragElement, dropElement);
  }

  restoreFitbSentenceStyleIfEmpty(container);
  repositionFitbDroppedAnswers(container);

  const allElements = document.querySelectorAll<HTMLElement>("[type='drop']");
  allElements.forEach(otherElement => {
    const dropObject =buildDragSelectedMapFromDOM();
    const storedTabIndexes = Object.keys(dropObject).map(Number);
    if (storedTabIndexes.includes(JSON.parse(otherElement.getAttribute('tab-index')))) {
      if (!(otherElement.getAttribute('dropAttr')?.toLowerCase() === DropMode.Diagonal)) {
        if (otherElement.tagName.toLowerCase() === 'lido-text') {
          otherElement.style.opacity = "1"
        }
      }
    } else {
      if (otherElement) {
        otherElement.style.opacity = "1"
      }

    }
  });
 
  // Update counts when a drag is reset/removed from a drop
  await executeActions("this.updateCountBlender='true'", container);

  handleShowCheck();
  highlightElement();
}

export async function onElementDropComplete(dragElement: HTMLElement, dropElement: HTMLElement): Promise<void> {
  const container = document.getElementById(LidoContainer) as HTMLElement;
  const selectedValueData = container.getAttribute(SelectedValuesKey) ?? "[]";
  const dragSelectedData = JSON.stringify(buildDragSelectedMapFromDOM());
  const dropSelectedDataobject =  buildDragSelectedMapFromDOM();
  const dropSelectedData=JSON.stringify(dropSelectedDataobject);
  let dropHasDrag = buildDropHasDragFromDOM();

  if (!dropElement) {
    handleResetDragElement(dragElement, dropElement, dropHasDrag, selectedValueData, dragSelectedData, dropSelectedData);
  }

  let dropTabIndex;
  if(dropElement){
    dropTabIndex = dropElement.getAttribute('tab-index');
  
    const isAllowOnlyOneDrop = dropElement.getAttribute('is-allow-only-one-drop') === 'false';
    if (dropHasDrag[dropTabIndex]?.isFull  && !isAllowOnlyOneDrop) {
      handleResetDragElement(dragElement, dropElement, dropHasDrag, selectedValueData, dragSelectedData, dropSelectedData);
      return;
    }
  }


  const isAllowOnlyCorrect = container.getAttribute('is-allow-only-correct') === 'true';
  if (isAllowOnlyCorrect) {
    if (!dropElement) {
      dragElement.style.transition = 'transform 0.5s ease';
      dragElement.style.transform = 'translate(0, 0)';
      handleResetDragElement(dragElement, dropElement, dropHasDrag, selectedValueData, dragSelectedData, dropSelectedData);
      return;
    }

    let isCorrect;
    const dragValue = dragElement.getAttribute('value')?.trim() || "";
    const dropValue = dropElement.getAttribute('value')?.trim() || "";

    if (Number(dragValue)) {
      const dragNum = Number(dragValue);
      //array of numbers
      if (dropValue.includes(',')) {
        const dropNums = dropValue.split(',');
        isCorrect = dropNums.some(num => Number(num) === dragNum);
      } else {
        //single number
        isCorrect = Number(dropValue) === dragNum;
      } 
    } else {
      //strings
      if(dropValue.includes(',')) {
        isCorrect = dropValue.toLowerCase().includes(dragValue.toLowerCase());
      } else {
        isCorrect = dropValue.toLowerCase() === dragValue.toLowerCase();
      }
    }

    if (!isCorrect) {
      const localStorageKey = `${LidoContainer}_dropData`;
      dragElement.style.transition = 'transform 0.5s ease';
      animateDragToTarget(dragElement, dropElement, container);
      
      const onInCorrect = dropElement.getAttribute('onInCorrect');

      await executeActions(onInCorrect, dropElement, dragElement);
      storingEachActivityScore(false);
      setTimeout(() => {
        dragElement.style.transform = 'translate(0, 0)';
        // storingEachActivityScore(false);
        // const oldDropIndex = dragToDropMap[dragElement.getAttribute('data-id')];
        // if (oldDropIndex !== undefined && dropHasDrag[oldDropIndex]) {
        //   dropHasDrag[oldDropIndex].isFull = false;
        //   delete dragToDropMap[dragElement.getAttribute('data-id')];
        //   const stored = JSON.parse(localStorage.getItem(localStorageKey) || '{}');
        //   delete stored[oldDropIndex];
        //   localStorage.setItem(localStorageKey, JSON.stringify(stored));
        // }

        handleResetDragElement(dragElement, dropElement, dropHasDrag, selectedValueData, dragSelectedData, dropSelectedData);
      }, 500);
      if (dragElement['type'] === 'option') {
        const childs = Array.from(container.querySelectorAll(`[value="${dragElement['value']}"]`));
        childs.forEach(item => {
          if (item === dragElement) return;
          if (item.getAttribute('value') === dragElement.getAttribute('value')) {
            item.replaceWith(dragElement);
          }
        });
      }
      return;
    } else {
      const checkdropAttr = container.getAttribute('dropAttr');
      if (checkdropAttr && checkdropAttr.toLowerCase() === DropMode.EnableAnimation.toLowerCase()) {
        //This function coming from animationhandler.ts
        dragDropAnimation(container, dragElement, dropElement);
      }
    }
  } else {
    const checkdropAttr = container.getAttribute('dropAttr');
    if (checkdropAttr && checkdropAttr.toLowerCase() === DropMode.EnableAnimation.toLowerCase()) {
      //This function coming from animationhandler.ts
      dragDropAnimation(container, dragElement, dropElement);
    }
  }

  if (dropElement) {
    let selectedValues: string[] = JSON.parse(container.getAttribute(SelectedValuesKey) ?? "[]");
    const dragValue = dragElement.getAttribute('value');
    if (dragValue && !selectedValues.includes(dragValue)) {
      selectedValues.push(dragValue); 
    }
  container.setAttribute(SelectedValuesKey, JSON.stringify(selectedValues));
    if (isFitbDrop(dropElement, container)) {
      prepareFitbSentence(dropElement);
      reserveFitbDropSize(dropElement, dragElement);
    } else if (dropElement.getAttribute('drop-attr') === 'stretch') {
      if (!dropElement.hasAttribute('data-original-width')) {
        const computedStyle = window.getComputedStyle(dropElement);
        dropElement.setAttribute('data-original-width', computedStyle.width);
      }

      const dragWidth = dragElement.offsetWidth;
      dropElement.style.width = `${dragWidth}px`;
    }

    if (!(dropElement.getAttribute('dropAttr')?.toLowerCase() === DropMode.Diagonal) && (dropElement.getAttribute('minDrops') === '1' || !dropElement.getAttribute('minDrops'))) {
      const isisFull = Object.values(dropHasDrag).find(item => document.getElementById(item.drop) === dropElement);
      const isAllowOnlyOneDrop = dropElement.getAttribute('is-allow-only-one-drop') === 'true';
    if (isAllowOnlyOneDrop && isisFull) {
            isisFull.isFull = true;
            dropElement.setAttribute('is-full', 'true');
            highlightElement()
          } else {
        console.warn('No matching drop item found for', dropElement);
      }
      //  container.setAttribute(DropHasDrag, JSON.stringify(dropHasDrag));

      if (dragSelectedData) {
        let dragSelected = JSON.parse(dragSelectedData);
        for (const key in dragSelected) {
          if (dragSelected[key].includes(dragElement['value']) && dragElement.classList.contains('dropped')) {
            const preDropId = dragElement.getAttribute('drop-to');
            const preDrop = container.querySelector(`#${preDropId}`) as HTMLElement;
            const preDropIndex = preDrop.getAttribute('tab-index');
            if (preDropIndex) {
              delete dragSelected[preDropIndex];
            }
          }
        }
        //  container.setAttribute(DragSelectedMapKey, JSON.stringify(dragSelected));
      }
      dragElement.classList.add('dropped');
      if (dragElement) {
        if (dropElement) {
          dragElement.setAttribute(DropToAttr, dropElement?.id);
        } else {
          dragElement.removeAttribute(DropToAttr);
        }
        dragElement.setAttribute(DropTimeAttr, new Date().getTime().toString());
      }

      // Check for overlaps and highlight only the most overlapping element
      if (dropElement && !dropHasDrag[dropTabIndex]?.isFull) {
        let mostOverlappedElement: HTMLElement = findMostoverlappedElement(dragElement, 'drag');
        const isAllowOnlyOneDrop = dropElement.getAttribute('is-allow-only-one-drop') === 'true';

        if (isAllowOnlyOneDrop && mostOverlappedElement) {
          dragToDropMap.set(dragElement, dropElement);
          dragElement.style.transform = 'translate(0,0)';
          dragElement.style.transition = 'transform 0.5s ease';
          if (isFitbDrop(dropElement, container)) repositionFitbDroppedAnswers(container);

          const allElements = document.querySelectorAll<HTMLElement>("[type='drop']");
          allElements.forEach(otherElement => {
            const dropObject =buildDragSelectedMapFromDOM();
            const storedTabIndexes = Object.keys(dropObject).map(Number);
            if (storedTabIndexes.includes(JSON.parse(otherElement.getAttribute('tab-index')))) {
              if (!(otherElement.getAttribute('dropAttr')?.toLowerCase() === DropMode.Diagonal)) {
                if (otherElement) {
                  otherElement.style.opacity = '0';
                }
              }
            } else {
              if (otherElement) {
                otherElement.style.opacity = '1';
              }
            }
          });
          return;
        }
      }
    }
  }
  if (!dropElement) {
    handleResetDragElement(dragElement, dropElement, dropHasDrag, selectedValueData, dragSelectedData, dropSelectedData);
    return;
  }
  updateBalanceOnDrop(dragElement, dropElement);
  if (dragSelectedData) {
    let currentDrop = dragToDropMap.get(dragElement);
    if (currentDrop) {      
      let prevDropItem = Object.values(dropHasDrag).find(item => document.getElementById(item.drop) === currentDrop);
      if (prevDropItem) {
        prevDropItem.isFull = false;
        if (isFitbDrop(currentDrop, container)) {
          restoreFitbDropStyle(currentDrop);
        }
        // container.setAttribute(DropHasDrag, JSON.stringify(dropHasDrag));
        reduceSizeToOriginal();
      }
    }
    //accepting identical
    // let dragSelected = JSON.parse(dragSelectedData);
    // for (const key in dragSelected) {
    //   if (dragSelected[key].includes(dragElement.id)) {
    //     delete dragSelected[key];
    //   }
    // }
    // localStorage.setItem(DragSelectedMapKey, JSON.stringify(dragSelected));
  }
  let dropLength =  parseInt(container.getAttribute(DropLength) ?? '0');
  dropLength += 1;
 container.setAttribute(DropLength, String(dropLength));

  if (dropLength === countPatternWords(dropElement['value'])) {
    const isisFull = Object.values(dropHasDrag).find(item => document.getElementById(item.drop) === dropElement);
    if (isisFull) {
      isisFull.isFull = true;
    } else {
      console.warn('No matching drop item found for', dropElement);
    }
    // memoryStorage[DropHasDrag] = dropHasDrag;
    //  container.setAttribute(DropHasDrag, JSON.stringify(dropHasDrag));
    dropLength = 0;
    container.setAttribute(DropLength, String(dropLength));
  }

  dragToDropMap.set(dragElement, dropElement);

  if (isFitbDrop(dropElement, container)) repositionFitbDroppedAnswers(container);

  // Add pulse and highlight effect for a successful match
  const isCorrect = dropElement['value'].toLowerCase().includes(dragElement['value'].toLowerCase());
  dispatchElementDropEvent(dragElement, dropElement, isCorrect);
  if(!isBlenderTemplate(container)){
      storingEachActivityScore(isCorrect);
  }

  dragElement.style.opacity = '1';

  const allDropElements = document.querySelectorAll<HTMLElement>('.drop-element');
  allDropElements.forEach(el => updateDropBorder(el));

  if (isBlenderTemplate(container)) {
    const requiredDrops = Number(dropElement.getAttribute('required-drops') ?? 0);
    const placedDrops = document.querySelectorAll(`[${DropToAttr}="${dropElement.id}"]`).length;
    const action = placedDrops > 0 && placedDrops <= requiredDrops
      ? dropElement.getAttribute('onCorrect')
      : dropElement.getAttribute('onInCorrect');

    if (action) {
      await executeActions(action, dropElement, dragElement);
    }
  }

  highlightElement();
  await onActivityComplete(dragElement, dropElement);
  const dropAction = container.getAttribute('drop-action');
  if (container.querySelector('lido-balance') && dropAction !== DropAction.Move && dropAction !== DropAction.InfiniteDrop) {
    placeDragOnBalancePlate(dragElement, dropElement);
  }
}

export function updateDropBorder(element: HTMLElement): void {
  if (!element || !element.classList.contains('drop-element')) return;
  const container = document.getElementById(LidoContainer) as HTMLElement;
  if (!container) return;
  const showBorder = container.getAttribute('show-drop-border');
  if (showBorder !== 'true' && !isBlenderTemplate(container)) {
    return;
  }
  const dropId = element.id;
  const dragSelectedElements = document.querySelectorAll(`[${DropToAttr}="${dropId}"]`);

  if (isBlenderTemplate(container)) {
    const requiredDrops = Number(element.getAttribute('required-drops') ?? 0);
    const placedDrops = dragSelectedElements.length;
    const showCorrectBorder = placedDrops > 0 && placedDrops <= requiredDrops;

    element.classList.toggle('empty', !showCorrectBorder);
    element.classList.remove('filled');
    element.style.setProperty(
      'border',
      showCorrectBorder ? '5px dashed green' : '5px dashed #f34d08',
      'important',
    );
    return;
  }

  if (dragSelectedElements.length > 0 && !isBlenderTemplate(container)) {
    element.classList.add('filled');
    element.classList.remove('empty');
    element.classList.remove('highlight-element')
  } else {
    if (!element.classList.contains('math-matrix')) {
      element.classList.add('empty');
    }
    element.classList.remove('filled');
  }
}

export function handleDropElement(element: HTMLElement): void {
  // let nextIndex = Object.keys(dropHas).length; // Get next index
  // dropHas[nextIndex] = { drop: element, isFull: false };
  element.classList.add('drop-element');
  let dropHas = buildDragSelectedMapFromDOM();
  const tabIndex = element.getAttribute('tab-index');

  if (typeof dropHas !== 'object' || dropHas === null) {
    dropHas = {};
  }

  // if (!dropHas[tabIndex]) {
  //   dropHas[tabIndex] = { drop: element.id, isFull: false };
  //   // localStorage.setItem(DropHasDrag, JSON.stringify(dropHas));
  // }
  element.onclick = () => {
    onClickDropOrDragElement(element, 'drop');
  };
  handlingElementFlexibleWidth(element, 'drop');
  updateDropBorder(element);
}

export async function onClickDropOrDragElement(element: HTMLElement, type: 'drop' | 'drag'): Promise<void> {
  const container = document.getElementById(LidoContainer) as HTMLElement;
  if(container.getAttribute('canplay') === 'false' || container.getAttribute("game-completed") === "true") return;
  // Remove the highlight class from elements matching the selector
  const highlightedElements = document.querySelectorAll(`[type='${type}']`);

  highlightedElements.forEach(el => {
    (el as HTMLElement).style.pointerEvents = ''; // Re-enable pointer events
    removeHighlight(el as HTMLElement);
  });

  // Dynamically create the highlight class if it doesn't exist
  if (!document.querySelector('#dynamic-highlight-style')) {
    const style = document.createElement('style');
    style.id = 'dynamic-highlight-style';
    style.innerHTML = `
      .highlight {
        // border: 4px solid #e74c3c; /* Thicker red border for more visibility */
        // border-radius: 12px; /* Larger rounded corners */
        // background-color: rgba(231, 76, 60, 0.3); /* Stronger, more noticeable background */
        // box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2), 0 12px 40px rgba(0, 0, 0, 0.2); /* Stronger shadow */
        // outline: 4px solid rgba(231, 76, 60, 0.6); /* Glow effect */
      }
    `;

    document.head.appendChild(style);
  }


  element?.classList.add('highlight-element');
  element.style.pointerEvents = "none";
  element.ariaPressed = 'true';

  const selectedDropElement: HTMLElement = type === 'drop' ? element : document.querySelector("[type='drop'].highlight-element");
  const selectedDragElement: HTMLElement = type === 'drag' ? element : document.querySelector("[type='drag'].highlight-element");
  
  setTimeout(() => {
    element.style.pointerEvents = "";
  }, 1000)
  
  if (!selectedDropElement || element.classList.contains("dropped")) {
    onClickDragElement(element);
    return;
  }
  if(element.classList.contains("drop-element"))return;
  if (selectedDropElement && selectedDragElement) { 
    selectedDropElement.style.pointerEvents = 'none'; // Disable pointer events on drop element during animation
    selectedDragElement.style.pointerEvents = 'none'; // Disable pointer events on drag element during animation
    if (selectedDragElement.getAttribute('drop-to')) return;
    // Add a transition for a smooth, slower movement
    (selectedDragElement as HTMLElement).style.transition = 'transform 0.5s ease'; // 0.5s for a slower move

    // Reset the transform of the drag element before calculating the new position
    (selectedDragElement as HTMLElement).style.transform = '';
    const container = document.getElementById(LidoContainer) as HTMLElement;

    const containerScale = getElementScale(container);
    

    // Get the positions of the drop and drag elements
    const dropRect = selectedDropElement.getBoundingClientRect();
    const dragRect = selectedDragElement.getBoundingClientRect();

    // Calculate the difference in positions
    const translateX = (dropRect.left - dragRect.left) / containerScale;
    const translateY = (dropRect.top - dragRect.top) / containerScale;

    // Move the drag element to the drop position
    selectedDragElement.style.transform = `translate(${translateX}px, ${translateY}px)`;

    // Remove highlights after moving the element
    if(!isBlenderTemplate(container)){
      const allElements = document.querySelectorAll(`*`);
      allElements.forEach(el => {
        removeHighlight(el as HTMLElement);
      });
    }

    // await new Promise(resolve => setTimeout(resolve, 500));
    await onElementDropComplete(selectedDragElement, selectedDropElement);
    if(container.getAttribute("drop-action") !== DropAction.InfiniteDrop && container.getAttribute("drop-action") !== DropAction.Move){
        selectedDragElement.style.pointerEvents = ''; 
    }
    selectedDropElement.style.pointerEvents = ''; // Re-enable pointer events on drop element after animation
    // ensure count update for click-to-drop flow
    await executeActions("this.updateCountBlender='true'", container);
  }
}

export const dragToDropMap = new Map<HTMLElement, HTMLElement | null>();
async function onClickDragElement(element: HTMLElement){
  const audioAttr = element.getAttribute('audio') as string;
  const hasValidAudio = audioAttr && audioAttr.trim().length > 0;
  if(hasValidAudio) {
    AudioPlayer.getI().stop();
  }
  
  const dropElements = buildDropHasDragFromDOM();
  const dragEl = element;
  if (!dragEl) {
    console.error('Element not found');
    return;
  }
  const currentTransform = getComputedStyle(dragEl).transform;
  removeHighlight(element);

  if (currentTransform && currentTransform !== 'none' && currentTransform !== 'matrix(1, 0, 0, 1, 0, 0)') {
    onElementDropComplete(dragEl, null);
    return;
  }

  let firstFalse = Object.values(dropElements).find(item => !item.isFull);
  

  if (firstFalse) {
    const dropEl = document.querySelector(`#${firstFalse.drop}`) as HTMLElement;
    dragEl.style.transition = 'transform 0.5s ease';
    await onElementDropComplete(dragEl, dropEl);
    const container = document.getElementById(LidoContainer) as HTMLElement;
    await executeActions("this.updateCountBlender='true'", container);
  }
}

export const appendingDragElementsInDrop = () => {
  const dragItems = document.querySelectorAll("[type='drag']");
  const dropItems = document.querySelectorAll("[type='drop']");
  if (!dragItems || !dropItems) return;
  
  const container = document.getElementById(LidoContainer) as HTMLElement;
  const isAllowOnlyCorrect = container.getAttribute('is-allow-only-correct') === 'true';
  const appendedDragIds = new Set<string>();
  
  dropItems.forEach(dropElement => {
    for (let i = 0; i < dragItems.length; i++) {
      const dragElement = dragItems[i] as HTMLElement;

      // Skip if already appended to another drop element
      if (appendedDragIds.has(dragElement.id)) continue;
      
      const drag = dragElement;
      const drop = dropElement as HTMLElement;
      
      if (isAllowOnlyCorrect === true) {
        if (drop['value'] === drag['value']) {
          drag.style.transform = 'translate(0,0)';
          drag.style.width = "stretch";
          drag.style.padding = '0'
          drop.appendChild(drag);
          appendedDragIds.add(drag.id);
          drag.style.pointerEvents = 'none';
          break;
        }
      } else {
        if (drop['value'].includes(drag['value'])) {
          drag.style.transform = 'translate(0,0)';
          drag.style.width = "stretch";
          drag.style.padding = '0'
          drop.appendChild(drag);
          appendedDragIds.add(drag.id);
          drag.style.pointerEvents = 'none';
        }
      }
    }
  });
};

const container = document.getElementById(LidoContainer) as HTMLElement;
export const reduceSizeToOriginal = () => {
  const dropItems = document.querySelectorAll("[type='drop']");
  //  let dropHasDrag = buildDragSelectedMapFromDOM();
  type DropHasDragType = { [key: string]: { values: string[]; isFull: boolean };};
  let dropHasDrag: DropHasDragType = buildDragSelectedMapFromDOM() as any;
  if (!dropItems || !container) return;
  if (!dropHasDrag || !dropItems) return;
  dropItems.forEach(dropElement => {
    const drop = dropElement as HTMLElement;
    const tabIndex = drop.getAttribute('tab-index');
    if (drop?.getAttribute('drop-attr')?.toLowerCase() === DropMode.Stretch && dropHasDrag[tabIndex].isFull === false) {
      const originalWidth = drop.getAttribute('data-original-width');
      dropElement.removeAttribute('is-full');
      if (originalWidth) {
        drop.style.width = originalWidth;
        drop.removeAttribute('data-original-width');
      }
    }
  });
};

export const multiplyBeedsCalculation = (dropElement: HTMLElement) => {
  const container = document.getElementById("lido-container") as HTMLElement;
  const beedsTextPlace = container.querySelector("#beedsText") as HTMLElement;
  if (!beedsTextPlace) return;

  const colsText = dropElement.getAttribute("cols") ?? "";
  if (colsText.trim() === "") return;

  const currentText = (beedsTextPlace.textContent ?? "").trim();
  if (currentText === "") {
    beedsTextPlace.textContent = colsText;
    return;
  }

  // Keep the expression part before "=" if it already exists.
  const expression = currentText.split("=")[0].trim();
  const newExpression = expression ? `${expression}+${colsText}` : colsText;
  const sum = newExpression
    .split("+")
    .map(part => Number(part.trim()))
    .reduce((acc, val) => (Number.isNaN(val) ? NaN : acc + val), 0);

  if (Number.isNaN(sum)) {
    beedsTextPlace.textContent = newExpression;
  } else {
    beedsTextPlace.textContent = `${newExpression}=${sum}`;
  }
}
