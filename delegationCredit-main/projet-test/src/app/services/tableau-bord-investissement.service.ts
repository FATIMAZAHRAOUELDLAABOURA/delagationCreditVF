import { Injectable } from '@angular/core';
import { Demande, Rubrique } from '../models/demande.model';

@Injectable({
  providedIn: 'root'
})
export class TableauBordInvestissementService {

  constructor() { }
buildPivot(demandes: Demande[]) {

    const map: Record<
      string,
      Record<string, Record<string, number>>
    > = {};

    const rubriquesSet = new Set<string>();

    demandes.forEach(d => {

      const region = d.region;
      const source = d.typeBudgetGlobal;

      if (!region || !source) return;

      if (!map[region]) map[region] = {};
      if (!map[region][source]) map[region][source] = {};

      d.rubriques?.forEach(r => {

        if (
          r.typeRubrique !== 'INVESTISSEMENT' ||
          !r.nomRubrique ||
          !r.montantDelegue
        ) return;

        rubriquesSet.add(r.nomRubrique);

        map[region][source][r.nomRubrique] =
          (map[region][source][r.nomRubrique] || 0) +
          r.montantDelegue;
      });
    });

    return {
      map,
      rubriques: Array.from(rubriquesSet)
    };
  }

buildPivotEngagement(demandes: Demande[]) {
  const map: Record<string, Record<string, Record<string, number>>> = {};
  const rubriquesSet = new Set<string>();

  demandes.forEach(d => {
    const region = d.region;
    const source = d.typeBudgetGlobal; // comme pour buildPivot

    if (!region || !source) return;

    // Parcours des rubriques de la demande
    d.rubriques?.forEach((r: Rubrique) => {
      if (!r.nomRubrique || !r.engagementFinancier) return;

      rubriquesSet.add(r.nomRubrique);

      if (!map[region]) map[region] = {};
      if (!map[region][source]) map[region][source] = {};
      if (!map[region][source][r.nomRubrique]) map[region][source][r.nomRubrique] = 0;

      map[region][source][r.nomRubrique] += Number(r.engagementFinancier);
    });
  });

  return { map, rubriques: Array.from(rubriquesSet) };
}

}