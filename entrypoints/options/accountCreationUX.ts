import ArcadeApiService from "../../services/arcadeApiService";

const PROFILE_URL_EXAMPLE =
  "https://www.skills.google/public_profiles/xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx";

type MessageKey = Parameters<typeof browser.i18n.getMessage>[0];

/**
 * Look up a localized string for the provided i18n message key.
 *
 * @param key - Message catalog key to resolve.
 * @returns Localized message string.
 */
function getMessage(key: MessageKey): string {
  return browser.i18n.getMessage(key);
}

/**
 * Return or lazily create the live validation helper container below the profile URL field.
 *
 * @param input - Profile URL input element inside the add-account modal.
 * @returns Existing or newly appended status helper element.
 */
function ensureHelper(input: HTMLInputElement): HTMLElement {
  const existing = document.getElementById("account-url-helper");
  if (existing) return existing;

  const helper = document.createElement("div");
  helper.id = "account-url-helper";
  helper.setAttribute("role", "status");
  helper.setAttribute("aria-live", "polite");
  helper.className = "mt-2 text-xs text-gray-500";
  input.closest(".bg-white")?.appendChild(helper);
  input.setAttribute("aria-describedby", helper.id);
  return helper;
}

/**
 * Synchronize disabled/busy styling and ARIA attributes on the account submit button.
 *
 * @param button - Submit button element inside the add-account modal.
 * @param enabled - Whether the current URL input is valid.
 * @param busy - Whether profile creation is currently in flight.
 */
function setButtonState(
  button: HTMLButtonElement,
  enabled: boolean,
  busy = false,
): void {
  button.disabled = !enabled || busy;
  button.setAttribute("aria-disabled", String(!enabled || busy));
  button.classList.toggle("opacity-60", !enabled || busy);
  button.classList.toggle("cursor-not-allowed", !enabled || busy);
  button.classList.toggle("cursor-pointer", enabled && !busy);

  if (busy) {
    button.setAttribute("aria-busy", "true");
  } else {
    button.removeAttribute("aria-busy");
  }
}

/**
 * Validate the profile URL field and update input border classes, helper copy, and button state.
 *
 * @param input - Profile URL input element.
 * @param button - Submit button element.
 * @param helper - Live status message element below the input.
 */
function updateInputState(
  input: HTMLInputElement,
  button: HTMLButtonElement,
  helper: HTMLElement,
): void {
  const value = input.value.trim();
  const isEmpty = value.length === 0;
  const isValid = !isEmpty && ArcadeApiService.isValidProfileUrl(value);

  input.classList.toggle("border-red-400", !isEmpty && !isValid);
  input.classList.toggle("focus:border-red-500", !isEmpty && !isValid);
  input.classList.toggle("border-emerald-400", isValid);
  input.setAttribute("aria-invalid", String(!isEmpty && !isValid));

  if (isEmpty) {
    helper.textContent = "";
    helper.className = "mt-2 text-xs text-gray-500";
  } else if (isValid) {
    helper.textContent = getMessage("labelAddAccount");
    helper.className = "mt-2 text-xs text-emerald-700";
  } else {
    helper.textContent = getMessage("errorInvalidProfileUrl");
    helper.className = "mt-2 text-xs text-red-600";
  }

  setButtonState(button, isValid);
}

/**
 * Transition the add-account modal controls into a loading state while fetching profile data.
 *
 * @param button - Submit button element.
 * @param helper - Live status message element below the input.
 */
function setBusyState(button: HTMLButtonElement, helper: HTMLElement): void {
  setButtonState(button, true, true);
  helper.textContent = getMessage("labelAdding");
  helper.className = "mt-2 text-xs text-indigo-700";
}

/**
 * Wire validation, keyboard submission, paste normalization, and loading observers on the add-account modal.
 */
function enhanceModal(): void {
  const modal = document.getElementById("add-account-modal");
  const input = document.getElementById(
    "account-url-input",
  ) as HTMLInputElement | null;
  const button = document.getElementById(
    "create-account-btn",
  ) as HTMLButtonElement | null;
  const loading = document.getElementById("loading-profile");
  const errorProfile = document.getElementById("error-profile");
  const errorMessage = document.getElementById("profile-error-message");
  const nickname = document.getElementById("account-nickname-input");

  if (!modal || !input || !button || input.dataset.uxEnhanced === "true") {
    return;
  }

  input.dataset.uxEnhanced = "true";
  input.setAttribute("autocomplete", "url");
  input.inputMode = "url";
  input.spellcheck = false;
  input.placeholder = PROFILE_URL_EXAMPLE;

  const helper = ensureHelper(input);
  updateInputState(input, button, helper);

  input.addEventListener("input", () => {
    updateInputState(input, button, helper);
  });

  input.addEventListener("paste", () => {
    window.setTimeout(() => {
      input.value = input.value.trim();
      updateInputState(input, button, helper);
    }, 0);
  });

  input.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Enter") return;

      event.preventDefault();
      event.stopImmediatePropagation();

      if (!button.disabled) {
        button.click();
      }
    },
    true,
  );

  button.addEventListener("click", () => {
    if (button.disabled) return;
    setBusyState(button, helper);
  });

  /**
   * Mirror async loading, error visibility, and nickname-step focus changes back to modal controls.
   */
  const syncAsyncState = (): void => {
    const isLoading = Boolean(loading && !loading.classList.contains("hidden"));
    const isErrorVisible = Boolean(
      errorProfile && !errorProfile.classList.contains("hidden"),
    );

    if (
      isErrorVisible &&
      errorMessage?.textContent?.trim() ===
        getMessage("errorUnableGetUserName").trim()
    ) {
      errorMessage.textContent = getMessage("errorInvalidProfileUrl");
    }

    if (isLoading) {
      setBusyState(button, helper);
      return;
    }

    updateInputState(input, button, helper);

    if (
      nickname &&
      !nickname.closest("#step-add-nickname")?.classList.contains("hidden")
    ) {
      (nickname as HTMLInputElement).focus();
    }
  };

  const stateObserver = new MutationObserver(syncAsyncState);

  for (const element of [loading, errorProfile]) {
    if (element) {
      stateObserver.observe(element, {
        attributes: true,
        attributeFilter: ["class", "data-error-seq"],
      });
    }
  }

  const nicknameStep = document.getElementById("step-add-nickname");
  if (nicknameStep) {
    stateObserver.observe(nicknameStep, {
      attributes: true,
      attributeFilter: ["class"],
    });
  }

  const modalObserver = new MutationObserver(() => {
    if (!modal.classList.contains("hidden")) {
      updateInputState(input, button, helper);
      window.setTimeout(() => input.focus(), 50);
    }
  });
  modalObserver.observe(modal, {
    attributes: true,
    attributeFilter: ["class"],
  });
}

/**
 * Initialize and maintain UX enhancements on the Options add-account modal across DOM updates.
 */
export function initAccountCreationUX(): void {
  enhanceModal();

  const observer = new MutationObserver(() => enhanceModal());
  observer.observe(document.body, { childList: true, subtree: true });
}
