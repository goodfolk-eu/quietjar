/** The widget settings, as documented on https://quietjar.com/en/developers/. */
export interface QuietJarOptions {
  /** Your public site key from the QuietJar dashboard. */
  site: string;
  /** ISO 4217 currency code. Defaults to "eur". */
  currency?: string;
  /** Goal id from the dashboard. Shows a progress meter on the button. */
  goal?: string;
  /** What the widget does once the goal is reached. Defaults to "hide". */
  goalReached?: "hide" | "show" | "show-with-bar";
  /** Up to 4 preset amounts, in major units. */
  amounts?: number[];
  /**
   * Smallest donation supporters can choose, in major units. Defaults to the
   * lowest amount the currency allows.
   */
  minAmount?: number;
  /** Offers supporters to make their donation monthly. Defaults to true. */
  monthly?: boolean;
  labels?: {
    headline?: string;
    icon?: string;
    body?: string;
    action?: string;
    close?: string;
    thanks?: string;
    other?: string;
    minimize?: string;
  };
  style?: {
    /** Accent color as a hex value. */
    color?: string;
    font?: "system" | "serif" | "rounded" | "mono" | "inherit";
    /** Raw CSS appended after the widget's own stylesheet. */
    css?: string;
  };
  close?: {
    enabled?: boolean;
    after?: "session" | "days" | "never" | "forever";
    /** Days hidden after closing. Only used when `after` is "days". */
    days?: number;
  };
  donation?: {
    /** Days hidden after a completed donation. Defaults to 30. */
    hideDays?: number;
  };
  position?: {
    corner?:
      | "bottom-right"
      | "bottom-center"
      | "bottom-left"
      | "top-right"
      | "top-center"
      | "top-left";
  };
  mount?: {
    /** CSS selector of the element to render inside, instead of the corner. */
    target?: string;
  };
}
