import { bilder } from "../lib/server/bilder";
import { sammlung } from "../lib/server/projekte";

export const load = () => ({
  grosse: sammlung.grosse.flatMap((projekt) => {
    const eigene = bilder.get(projekt.kennung);
    return eigene ? [{ projekt, bilder: eigene }] : [];
  }),
});
