import { faGithub } from "@fortawesome/free-brands-svg-icons";
import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import {
  faArrowUpRightFromSquare, faBook, faBookOpen, faDisplay, faDownload, faGrip, faHeadphones, faImages, faMobileScreen,
  faPlane, faPlay, faPuzzlePiece, faShareNodes, faStar, faVolumeHigh,
  faVolumeXmark,
} from "@fortawesome/free-solid-svg-icons";

/** Alle Symbole der Seite. Nur was hier steht, kommt in die Auslieferung. */
export const SYMBOLE = {
  abspielen: faPlay,
  alle: faGrip,
  bilder: faImages,
  buch: faBook,
  extern: faArrowUpRightFromSquare,
  github: faGithub,
  hoeren: faHeadphones,
  laden: faDownload,
  lesen: faBookOpen,
  offline: faPlane,
  puzzle: faPuzzlePiece,
  schirm: faDisplay,
  stern: faStar,
  stumm: faVolumeXmark,
  teilen: faShareNodes,
  telefon: faMobileScreen,
  ton: faVolumeHigh,
} as const satisfies Record<string, IconDefinition>;

export type Symbolname = keyof typeof SYMBOLE;
export const istSymbol = (name: string): name is Symbolname => Object.hasOwn(SYMBOLE, name);
