/**
 * Scrolls smoothly to an element specified by a query selector
 * @param selector - CSS query selector string to find the target element
 * @param options - Scroll behavior options
 */
export function scrollToElement(
  selector: string,
  options: {
    behavior?: ScrollBehavior;
    block?: ScrollLogicalPosition;
    inline?: ScrollLogicalPosition;
    offset?: number;
  } = {}
): void {
  const {
    behavior = 'smooth',
    block = 'center',
    inline = 'nearest',
    offset = 0
  } = options;

  const element = document.querySelector(selector);
  
  if (!element) {
    console.warn(`Element with selector "${selector}" not found`);
    return;
  }

  if (offset === 0) {
    element.scrollIntoView({
      behavior,
      block,
      inline
    });
  } else {
    // Calculate position with offset
    const elementRect = element.getBoundingClientRect();
    const absoluteElementTop = elementRect.top + window.pageYOffset;
    const targetPosition = absoluteElementTop + offset;

    window.scrollTo({
      top: targetPosition,
      behavior
    });
  }
}

/**
 * Scrolls to an element within a scrollable container
 * @param containerSelector - CSS selector for the scrollable container
 * @param targetSelector - CSS selector for the target element within the container
 * @param options - Scroll behavior options
 */
export function scrollToElementInContainer(
  containerSelector: string,
  targetSelector: string,
  options: {
    behavior?: ScrollBehavior;
    block?: ScrollLogicalPosition;
    inline?: ScrollLogicalPosition;
  } = {}
): void {
  const {
    behavior = 'smooth',
    block = 'center',
    inline = 'nearest'
  } = options;

  const container = document.querySelector(containerSelector);
  const target = document.querySelector(targetSelector);

  if (!container) {
    console.warn(`Container with selector "${containerSelector}" not found`);
    return;
  }

  if (!target) {
    console.warn(`Target element with selector "${targetSelector}" not found`);
    return;
  }

  target.scrollIntoView({
    behavior,
    block,
    inline
  });
}