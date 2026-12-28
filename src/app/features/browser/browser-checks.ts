/* Copyright (c) 2025-2026 Gene Ressler
   SPDX-License-Identifier: GPL-3.0-or-later */

// Hardware feature scanner. Pure Typescript because it's needed before Angular bootstraps.

/** Generic recognized browser types. */
export type Browser =
  | 'Chrome'
  | 'Edge (chromium)'
  | 'Edge (legacy)'
  | 'Firefox'
  | 'Opera'
  | 'Safari'
  | 'Samsung'
  | 'unknown';

/** Browser features of interest to this app. */
export type BrowserFeatures = {
  addEventListener: boolean;
  async: boolean;
  browser: Browser;
  supportedBrowser: boolean;
  canvas: boolean;
  classList: boolean;
  localStorage: boolean;
  mouse: boolean;
  querySelectorAll: boolean;
  screenSize: string;
  supportedScreenSize: boolean;
  viewportUnits: boolean;
  webAssembly: boolean;
  webgl2: boolean;
};

// Don't move following below BROWSER_FEATURES decl.
/** Browsers we attempt to make trouble free. */
const SUPPORTED_BROWSERS: Browser[] = ['Chrome', 'Edge (chromium)', 'Firefox', 'Opera'];
/** Minimum allowed screen horizontal size. If changing, update index.html and public/browserinfo/index.html. */
const MIN_HORIZONTAL_PIXELS = 1280;
/** Minimum allowed screen vertical size. If changing, update index.html and public/browserinfo/index.html. */
const MIN_VERTICAL_PIXELS = 720;

/** A report on whether needed features are present in the current browser. */
export const BROWSER_FEATURES: BrowserFeatures = getFeatures(document);

/** Features that must be present, else ASCE Bridge Designer is likely to fail or be unusable. */
type Mandatory =
  | 'addEventListener'
  | 'async'
  | 'canvas'
  | 'classList'
  | 'localStorage'
  | 'mouse'
  | 'querySelectorAll'
  | 'supportedBrowser'
  | 'supportedScreenSize'
  | 'viewportUnits'
  | 'webgl2'; // Mandatory as context is created eagerly whether fly-thru is requested or not.

/** Type to force feature table consistency. */
type MandatoryDescriptions<K extends keyof BrowserFeatures> = {
  [P in K]: string;
};

/**
 * Key for remembering what's already been reported to the user. Can't start with
 * `bridge-designer`, else it will be cleared by session state service.
 */
const LOCAL_STORAGE_KEY = 'browser-signature-v1';

/**
 * Returns true if features are missing and user acks, false if no features missing,
 * user wants to ignore, or the user has already seen a report of the same features.
 */
export function areBrowserFeaturesMissing(): boolean {
  // Don't concern the user if nothing changed since they cancelled last time.
  // NOTE: The URL GET /?reset param mechanism clears this, too, visible during the app load afterward.
  const previousFeaturesJson = BROWSER_FEATURES.localStorage && window.localStorage.getItem(LOCAL_STORAGE_KEY);
  const currentFeaturesJson = JSON.stringify(BROWSER_FEATURES);
  if (previousFeaturesJson !== null && previousFeaturesJson === currentFeaturesJson) {
    return false;
  }
  const mandatory: MandatoryDescriptions<Mandatory> = {
    addEventListener: $localize`:Name of missing browser feature:HTML addEventListener`,
    async: $localize`:Name of missing browser feature:HTML async`,
    canvas: $localize`:Name of missing browser feature:HTML canvas`,
    classList: $localize`:Name of missing browser feature:HTML classList`,
    localStorage: $localize`:Name of missing browser feature:local storage`,
    mouse: $localize`:Name of missing browser feature:detectable mouse`,
    querySelectorAll: $localize`:Name of missing browser feature:HTML querySelectorAll`,
    supportedScreenSize: $localize`:Name of missing browser feature:screen size ${MIN_HORIZONTAL_PIXELS}:minimumAllowedHorizontalPixels:x${MIN_VERTICAL_PIXELS}:minimumAllowedVerticalPixels: or higher (found ${BROWSER_FEATURES.screenSize}:actualScreenPixelSize:)`,
    supportedBrowser: $localize`:Name of missing browser feature:a supported browser (found ${BROWSER_FEATURES.browser}:browserBrandName:, which is not)`,
    viewportUnits: $localize`:Name of missing browser feature:CSS viewport units`,
    webgl2: $localize`:Name of missing browser feature:WebGL2 for fly-thru test animation`,
  };
  const missing = Object.entries(mandatory)
    .filter(([feature, _]) => !BROWSER_FEATURES[feature as keyof BrowserFeatures])
    .map(([_, description]) => description);
  // Don't concern the user if no mandatory features are missing.
  if (missing.length === 0) {
    return false;
  }
  const wantsHelp = confirm(
    $localize`:Confirmation dialog heading for list of missing browser features (whitespace matters):Oops. Looks like your browser is missing some bits 
needed by the ASCE Bridge Designer:
` +
      missing.map(item => ` - ${item}`).join('\n') +
      $localize`:Confirmation dialog comment to user (whitespace matters):
This means likely problems or failure if you continue.` +
      $localize`:Confirmation dialog user instruction (whitespace matters):

Click OK for information about ASCE Bridge Designer's 
browser requirements or Cancel to continue 
running ASCE Bridge Designer anyway.
 
NOTE: If you Cancel, this warning won't reappear unless something changes.`,
  );
  if (!wantsHelp) {
    // User cancelled. Don't show dialog again until something changes.
    window.localStorage.setItem(LOCAL_STORAGE_KEY, currentFeaturesJson);
  }
  return wantsHelp;
}

/**
 * Probes the browser to see what it can do and returns a summary record.
 * Thanks to features.js for many of the ideas herein.
 */
function getFeatures(document: Document): BrowserFeatures {
  const documentElement = document.documentElement;
  function create(elementName: string): HTMLElement {
    return document.createElement(elementName);
  }
  function hasMedia(spec: string) {
    return window.matchMedia(spec).matches;
  }
  const browser = classifyBrowser();
  return {
    addEventListener: !!window.addEventListener,
    async: 'async' in create('script'),
    browser,
    canvas: (() => {
      const canvas = create('canvas') as HTMLCanvasElement;
      return !!(canvas.getContext && canvas.getContext('2d'));
    })(),
    classList: 'classList' in documentElement,
    localStorage: (() => {
      try {
        const key = 'bd-test-tmp-to-be-removed';
        const val = 'x'.repeat(64 * 1024); // Estimated max.
        window.localStorage.setItem(key, val);
        window.localStorage.removeItem(key);
        return true;
      } catch (err) {
        return !!window.localStorage.length;
      }
    })(),
    mouse: !!hasMedia('(pointer: fine)') && hasMedia('(hover: hover)'),
    querySelectorAll: !!document.querySelectorAll,
    screenSize: `${screen.width}x${screen.height}`,
    supportedBrowser: SUPPORTED_BROWSERS.includes(browser),
    supportedScreenSize: screen.width >= MIN_HORIZONTAL_PIXELS && screen.height >= MIN_VERTICAL_PIXELS,
    viewportUnits: (() => {
      const element = create('dummy');
      try {
        element.style.width = '1vw';
        return element.style.width !== '';
      } catch (err) {
        return false;
      }
    })(),
    webAssembly: typeof WebAssembly !== 'undefined' && typeof WebAssembly.instantiate === 'function',
    webgl2: (() => {
      const canvas = create('canvas') as HTMLCanvasElement;
      return !!(canvas.getContext && canvas.getContext('webgl2'));
    })(),
  };
}

/** Examines the browser user agent string to determine what browser we're running. */
function classifyBrowser(): Browser {
  {
    const browsersByKeyword: Record<string, Browser> = {
      Firefox: 'Firefox',
      SamsungBrowser: 'Samsung',
      Opera: 'Opera',
      OPR: 'Opera',
      Edge: 'Edge (legacy)',
      Edg: 'Edge (chromium)',
      Chrome: 'Chrome',
      Safari: 'Safari',
    };
    const agent = window.navigator.userAgent;
    for (const [keyword, name] of Object.entries(browsersByKeyword)) {
      if (agent.includes(keyword)) {
        return name;
      }
    }
    return 'unknown';
  }
}
