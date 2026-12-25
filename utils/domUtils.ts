/**
 * DOM utility functions for common DOM operations
 */

/**
 * Escape HTML special characters before interpolating untrusted text into HTML markup.
 *
 * @param rawText - Untrusted string value to escape.
 * @returns Escaped HTML-safe string.
 */
export function escapeHtmlContent(rawText: string): string {
  return String(rawText)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Return an image URL only when it uses an approved, safe scheme.
 *
 * @param value - Candidate image URL from profile or badge metadata.
 * @returns Safe trimmed URL, or an empty string when rejected.
 */
export function sanitizeProfileImageUrl(value?: string | null): string {
  if (!value) return "";
  const normalized = value.trim();
  if (/^data:image\/(?:avif|gif|jpe?g|png|webp);base64,/iu.test(normalized)) {
    return normalized;
  }
  try {
    const parsed = new URL(normalized);
    return ["http:", "https:", "blob:"].includes(parsed.protocol)
      ? normalized
      : "";
  } catch {
    return "";
  }
}

export const DOMUtils = {
  /**
   * Get element by ID with type casting
   */
  getElementById<T extends HTMLElement = HTMLElement>(id: string): T | null {
    return document.getElementById(id) as T | null;
  },

  /**
   * Get input element by ID
   */
  getInputElement(id: string): HTMLInputElement | null {
    return this.getElementById<HTMLInputElement>(id);
  },

  /**
   * Get textarea element by ID
   */
  getTextAreaElement(id: string): HTMLTextAreaElement | null {
    return this.getElementById<HTMLTextAreaElement>(id);
  },

  /**
   * Set text content for element
   */
  setTextContent(id: string, content: string): void {
    const element = this.getElementById(id);
    if (element) {
      element.textContent = content;
    }
  },

  /**
   * Set input value
   */
  setInputValue(id: string, value: string): void {
    const input = this.getInputElement(id);
    if (input) {
      input.value = value;
    }
  },

  /**
   * Get input value
   */
  getInputValue(id: string): string {
    const input = this.getInputElement(id);
    return input?.value?.trim() || "";
  },

  /**
   * Show/hide element
   */
  toggleElementVisibility(id: string, show: boolean): void {
    const element = this.getElementById(id);
    if (element) {
      if (show) {
        element.classList.remove("hidden");
      } else {
        element.classList.add("hidden");
      }
    }
  },

  /**
   * Add event listener to element
   */
  addEventListener(id: string, event: string, handler: EventListener): void {
    const element = this.getElementById(id);
    if (element) {
      element.addEventListener(event, handler);
    }
  },

  /**
   * Setup multiple event listeners with proper typing
   */
  setupEventListeners(
    config: Array<{
      id: string;
      event: string;
      handler: (event: Event) => void | Promise<void>;
    }>,
  ): void {
    for (const { id, event, handler } of config) {
      this.addEventListener(id, event, handler as EventListener);
    }
  },

  /**
   * Set image source
   */
  setImageSrc(id: string, src: string): void {
    const img = this.getElementById<HTMLImageElement>(id);
    if (img) {
      img.src = src;
      img.style.display = "block";
    }
  },

  /**
   * Clear multiple input fields
   */
  clearInputs(ids: string[]): void {
    for (const id of ids) {
      this.setInputValue(id, "");
    }
  },

  /**
   * Update element text content with fallback
   */
  updateTextWithFallback(
    id: string,
    content?: string | number,
    fallback = "0",
  ): void {
    const element = this.getElementById(id);
    if (element) {
      element.textContent = content ? content.toString() : fallback;
    }
  },
};
