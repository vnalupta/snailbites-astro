/** Tuning for the journey page, shared by its styles and its script. */

/** Below this width (px) the page switches to the phone layout: the line runs down the left margin. */
export const PHONE_WIDTH = 760;
/** Media query for the phone layout. */
export const PHONE_QUERY = `screen and (max-width: ${PHONE_WIDTH - 1}px)`;

/** The pen tip rides at this fraction of the screen height. */
export const PEN = 0.5;
/** How quickly the drawn line catches up with the scroll position, 0–1 per frame. */
export const FOLLOW = 0.2;
/** Seconds for the glide to a slide (Begin, or a dot on the rail). */
export const GLIDE = 1.6;
/** Pixels of line over which the cue under Begin fades out as the line fades in. */
export const FADE = 180;
/** A slide is "current" while it crosses this fraction of the screen height. */
export const ACTIVE_AT = 0.55;
/** A slide's copy starts rising in when its top reaches this fraction of the screen height. */
export const REVEAL_AT = 0.68;
/** How far each slide's copy drifts while it scrolls past, as a share of its height. */
export const DRIFT = 0.06;
