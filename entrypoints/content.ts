import LabService from "../services/labService";
import ProfileService from "../services/profileService";
import BackToTopService from "../services/backToTopService";
// Import styles for content script so wxt emits content-scripts/content.css
import "../assets/tailwind.css";

/**
 * Determine whether the current pathname represents the user's Skills Boost profile page.
 *
 * @param pathname - URL pathname to test.
 * @returns True for `/my_account/profile` and subpaths/trailing slashes.
 */
function isProfileRoutePath(pathname: string): boolean {
  return (
    pathname === "/my_account/profile" ||
    pathname.startsWith("/my_account/profile/")
  );
}

export default defineContentScript({
  matches: [
    "https://www.skills.google/games/*/labs/*",
    "https://skills.google/games/*/labs/*",
    "https://www.skills.google/course_templates/*/labs/*",
    "https://skills.google/course_templates/*/labs/*",
    "https://www.skills.google/focuses/*",
    "https://skills.google/focuses/*",
    "https://www.skills.google/my_account/profile*",
    "https://skills.google/my_account/profile*",
    "https://www.skills.google/paths/*/course_templates/*/labs/*",
    "https://skills.google/paths/*/course_templates/*/labs/*",
  ],
  cssInjectionMode: "ui",

  /**
   * Initialize Skills Boost lab, profile, and scroll helpers and tear them down on invalidation.
   *
   * @param ctx - WXT content-script lifecycle context.
   */
  async main(ctx) {
    BackToTopService.initialize(ctx);

    const ui = await createShadowRootUi(ctx, {
      name: "tailwind-extension",
      position: "inline",
      anchor: "body",
      onMount() {
        document.querySelector(".js-lab-leaderboard")?.remove();
        if (isProfileRoutePath(window.location.pathname)) {
          ProfileService.initialize();
        }
      },
    });
    ui.mount();

    /**
     * Evaluate current route helpers after initial load or SPA navigation.
     */
    const handleContentRouteUpdate = (): void => {
      document.querySelector(".js-lab-leaderboard")?.remove();
      if (isProfileRoutePath(window.location.pathname)) {
        ProfileService.initialize();
      }
      if (LabService.isLabPage()) {
        LabService.processLabPage().catch((error) => {
          if (import.meta.env.DEV) {
            console.warn("[content] Failed to process lab page:", error);
          }
        });
      } else {
        LabService.cleanupActiveResources();
      }
    };

    handleContentRouteUpdate();

    window.addEventListener("popstate", handleContentRouteUpdate);
    ctx.addEventListener(
      window,
      "wxt:locationchange",
      handleContentRouteUpdate,
    );
    ctx.onInvalidated(() => {
      window.removeEventListener("popstate", handleContentRouteUpdate);
      LabService.cleanupActiveResources();
    });
  },
});
