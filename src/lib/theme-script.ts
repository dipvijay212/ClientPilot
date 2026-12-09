import { appConfig } from "@/config";

/**
 * Blocking script injected in <head> so saved preferences are applied before
 * first paint (no theme flash, no sidebar width jump). Kept dependency-free.
 *
 * - Theme: stored as a JSON string ("light" | "dark" | "system").
 * - Sidebar: zustand-persist JSON ({ state: { sidebarCollapsed } }).
 */
export const preferencesInitScript = `(function(){var r=document.documentElement;try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(appConfig.storageKeys.theme)})||'"system"');var d=p==="dark"||((p!=="light")&&window.matchMedia("(prefers-color-scheme: dark)").matches);r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";}catch(e){}try{var u=JSON.parse(localStorage.getItem(${JSON.stringify(appConfig.storageKeys.ui)})||"null");r.dataset.sidebar=u&&u.state&&u.state.sidebarCollapsed?"collapsed":"expanded";}catch(e){r.dataset.sidebar="expanded";}})();`;
