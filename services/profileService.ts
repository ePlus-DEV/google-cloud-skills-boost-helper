import UIComponents from "../components/uiComponents";

/**
 * Service to handle profile page functionality
 */
class ProfileService {
  /**
   * Enable the public profile checkbox, notify form listeners, and show guidance once.
   */
  static setupPublicProfile(): void {
    const publicProfileChecked = document.querySelector<HTMLInputElement>(
      "#public_profile_checked",
    );

    if (publicProfileChecked && !publicProfileChecked.checked) {
      publicProfileChecked.checked = true;
      publicProfileChecked.dispatchEvent(new Event("input", { bubbles: true }));
      publicProfileChecked.dispatchEvent(
        new Event("change", { bubbles: true }),
      );

      const formElement = document.querySelector(".simple_form.edit_user");
      if (
        formElement &&
        !document.querySelector("ql-warningbox[data-eplus-profile-warning]")
      ) {
        const warningBox = document.createElement("ql-warningbox");
        warningBox.setAttribute("data-eplus-profile-warning", "true");
        warningBox.textContent = ` ${browser.i18n.getMessage(
          "notePleaseSetUpTheSettings",
        )} `;
        formElement.insertAdjacentElement("afterend", warningBox);
      }
    }
  }

  /**
   * Add a single copy button to the public profile link section.
   */
  static setupPublicProfileCopyButton(): void {
    const publicProfileElement = document.querySelector(
      ".ql-body-medium.public-profile.public",
    );

    if (
      publicProfileElement &&
      !publicProfileElement.querySelector(".eplus-profile-copy-btn")
    ) {
      const linkElement = publicProfileElement.querySelector("a");
      if (linkElement) {
        const copyButton = UIComponents.createCopyButton(linkElement);
        copyButton.classList.add("eplus-profile-copy-btn");
        publicProfileElement.appendChild(copyButton);
      }
    }
  }

  /**
   * Handle auto-scroll to public profile section if hash is present
   */
  static handleAutoScroll(): void {
    if (window.location.hash === "#public-profile") {
      const publicProfileElement = document.querySelector("#public-profile");
      if (publicProfileElement) {
        const elementPosition =
          publicProfileElement.getBoundingClientRect().top + window.pageYOffset;

        window.scrollTo({
          top: elementPosition,
          behavior: "smooth",
        });
      }
    }
  }

  /**
   * Initialize all profile page functionality
   */
  static initialize(): void {
    this.setupPublicProfile();
    this.setupPublicProfileCopyButton();
    this.handleAutoScroll();
  }
}

export default ProfileService;
