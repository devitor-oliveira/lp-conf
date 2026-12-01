/// <reference types="vite/client" />

import type { Picture } from "vite-imagetools";

declare module "*?hero" {
  const picture: Picture;
  export default picture;
}

declare module "*?about" {
  const picture: Picture;
  export default picture;
}

declare module "*?menu" {
  const picture: Picture;
  export default picture;
}

declare module "*?thumb" {
  const picture: Picture;
  export default picture;
}
