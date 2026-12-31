// The visitor's analytics choice: kept in this browser only, never sent anywhere.
export const consentKey = "vathidb-analytics";
export type Choice = "granted" | "denied";

// Tag Manager starts Clarity and PostHog on this event, and only with analytics consent.
export const grantedEvent = "consent_analytics_granted";

// The footer's Cookie Settings button sends this to open the banner again.
export const openSettingsEvent = "vathidb:cookie-settings";
