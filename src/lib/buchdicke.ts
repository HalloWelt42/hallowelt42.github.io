/** Ab so vielen Seiten wird ein Buch auf der Seite nicht mehr dicker gezeichnet. */
export const DICKSTES = 1750;

/** Wie dick ein Buch gezeichnet wird: 0 hauchdünn bis 1 so dick wie möglich. Ohne Seitenzahl (Buch in Arbeit) hauchdünn. */
export const buchdicke = (seiten = 0): number => Math.round(Math.min(1, Math.max(0, seiten / DICKSTES)) * 1000) / 1000;
