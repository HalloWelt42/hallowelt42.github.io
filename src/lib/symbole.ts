import { faGithub } from "@fortawesome/free-brands-svg-icons";
import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import {
  faArrowUpRightFromSquare, faBell, faBook, faBookOpen, faBurst, faClock, faClockRotateLeft, faClone, faCode, faCopy,
  faDisplay, faDownload, faFolderOpen, faGrip, faHandPointer, faHeadphones, faImages, faLanguage, faLayerGroup,
  faLink, faMagnifyingGlass, faMedal, faMicrochip, faMobileScreen, faNoteSticky, faPenNib, faPlane, faPlay, faPlug,
  faPuzzlePiece, faRotateLeft, faRss, faShareNodes, faShieldHalved, faSliders, faStar, faTag,
  faUpRightAndDownLeftFromCenter, faVolumeHigh, faVolumeXmark,
} from "@fortawesome/free-solid-svg-icons";

/** Alle Symbole der Seite. Nur was hier steht, kommt in die Auslieferung. */
export const SYMBOLE = {
  abo: faRss,
  abspielen: faPlay,
  abzeichen: faMedal,
  alle: faGrip,
  bilder: faImages,
  buch: faBook,
  code: faCode,
  etikett: faTag,
  extern: faArrowUpRightFromSquare,
  feuerwerk: faBurst,
  github: faGithub,
  groesse: faUpRightAndDownLeftFromCenter,
  hand: faHandPointer,
  hoeren: faHeadphones,
  karten: faClone,
  ki: faMicrochip,
  kopieren: faCopy,
  laden: faDownload,
  lesen: faBookOpen,
  material: faLayerGroup,
  notiz: faNoteSticky,
  offline: faPlane,
  ordner: faFolderOpen,
  puzzle: faPuzzlePiece,
  regler: faSliders,
  schirm: faDisplay,
  schutz: faShieldHalved,
  sprache: faLanguage,
  stecker: faPlug,
  stern: faStar,
  stift: faPenNib,
  stumm: faVolumeXmark,
  suche: faMagnifyingGlass,
  teilen: faShareNodes,
  telefon: faMobileScreen,
  ton: faVolumeHigh,
  uhr: faClock,
  verbinden: faLink,
  verlauf: faClockRotateLeft,
  wecker: faBell,
  zurueck: faRotateLeft,
} as const satisfies Record<string, IconDefinition>;

export type Symbolname = keyof typeof SYMBOLE;
export const istSymbol = (name: string): name is Symbolname => Object.hasOwn(SYMBOLE, name);
