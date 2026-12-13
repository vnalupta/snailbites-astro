import { style, globalStyle } from "@vanilla-extract/css";

export const wrapper = style({
  display: "grid",
  marginTop: "100px",
  // minmax(0, …): a long line of code scrolls in its block instead of
  // widening the column past the screen.
  gridTemplateColumns: "minmax(0, 3fr) minmax(0, 1fr)",
  maxWidth: "1200px",
  margin: "0 auto",

  "@media": {
    // Below this the "Read more" list moves under the post.
    "screen and (max-width: 900px)": {
      gridTemplateColumns: "minmax(0, 1fr)",
      padding: "0 40px",
    },
    "screen and (max-width: 540px)": {
      padding: "0 25px",
    },
  },
});

export const post = style({
  paddingRight: "50px",

  "@media": {
    "screen and (max-width: 900px)": {
      paddingRight: 0,
    },
  },
});

globalStyle(`${post} img`, {
  maxWidth: "min(700px, 100%)",
  margin: "0 auto",
  border: "1px solid black",
});
