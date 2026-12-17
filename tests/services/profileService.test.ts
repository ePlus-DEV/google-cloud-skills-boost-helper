import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ProfileService from "../../services/profileService";

describe("ProfileService", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    vi.spyOn(browser.i18n, "getMessage").mockImplementation((key) =>
      String(key),
    );
  });

  afterEach(() => {
    document.body.innerHTML = "";
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe("setupPublicProfile", () => {
    it("enables checkbox, dispatches bubbling input and change events, and appends warningbox once", () => {
      document.body.innerHTML = `
        <form class="simple_form edit_user">
          <input id="public_profile_checked" type="checkbox" />
        </form>
      `;

      const observedEvents: string[] = [];
      const formElement = document.querySelector(".simple_form.edit_user")!;
      formElement.addEventListener("input", () => observedEvents.push("input"));
      formElement.addEventListener("change", () =>
        observedEvents.push("change"),
      );

      ProfileService.setupPublicProfile();

      const checkbox = document.querySelector<HTMLInputElement>(
        "#public_profile_checked",
      )!;
      expect(checkbox.checked).toBe(true);
      expect(observedEvents).toEqual(["input", "change"]);

      const warnings = document.querySelectorAll(
        "ql-warningbox[data-eplus-profile-warning]",
      );
      expect(warnings).toHaveLength(1);
      expect(warnings[0].textContent?.trim()).toBe(
        "notePleaseSetUpTheSettings",
      );

      // Even if the checkbox reverts before re-running setup, do not duplicate warning boxes.
      checkbox.checked = false;
      ProfileService.setupPublicProfile();
      expect(
        document.querySelectorAll("ql-warningbox[data-eplus-profile-warning]"),
      ).toHaveLength(1);
    });
  });

  describe("setupPublicProfileCopyButton", () => {
    it("appends a single copy button even when invoked multiple times", () => {
      document.body.innerHTML = `
        <div class="ql-body-medium public-profile public">
          <a href="https://www.skills.google/public_profiles/sample-id">Public Profile</a>
        </div>
      `;

      ProfileService.setupPublicProfileCopyButton();
      ProfileService.setupPublicProfileCopyButton();

      expect(
        document.querySelectorAll(".eplus-profile-copy-btn"),
      ).toHaveLength(1);
    });
  });

  describe("handleAutoScroll", () => {
    it("smoothly scrolls to #public-profile when the location hash matches", () => {
      document.body.innerHTML = `<section id="public-profile"></section>`;
      const section = document.querySelector<HTMLElement>("#public-profile")!;
      vi.spyOn(section, "getBoundingClientRect").mockReturnValue({
        top: 320,
      } as DOMRect);

      vi.stubGlobal(
        "location",
        new URL("https://www.skills.google/my_account/profile#public-profile"),
      );
      vi.stubGlobal("pageYOffset", 80);
      const scrollToSpy = vi
        .spyOn(window, "scrollTo")
        .mockImplementation(() => {});

      ProfileService.handleAutoScroll();

      expect(scrollToSpy).toHaveBeenCalledWith({
        top: 400,
        behavior: "smooth",
      });
    });
  });
});
