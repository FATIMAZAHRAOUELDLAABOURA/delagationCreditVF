import { Opinion } from "./opinion";

export interface Rubrique {
  idRubrique?: number;
  nomRubrique: string;
  montantPropose: number;
  decision?: string;
  montantDelegue?: number;
  typeBudget?: string;
  refMarche?: string;
  engagementFinancier?: number;
  typeRubrique?: 'FONCTIONNEMENT' | 'INVESTISSEMENT';
}

export interface Demande {
  idDemande?: number;
  annee?:string;
  dateCreation?: string;
  etat?: string;
  decision?: string;
  region?: string;
  province?: string;
  projet?: string;
  projetAvecBudget?: string;
  typeCentre?: string;
  typeEngagement?: string;
  typeBudgetGlobal?: string;
  suiviEnvoye?: Boolean;
  commentaire?: string;
  etatAvancement?: string;
  referenceConvention?: string;
  situationImmobiliere?: string;
  adresse?: string;
  zone?: string;
  dateDebutTravaux?: string;
  dateFinTravaux?: string;
  dateDelegation?: string;
  dateDernierModif?: string;
  rubriques: Rubrique[];
  rubriquesFonctionnement?: Rubrique[];
  rubriquesInvestissement?: Rubrique[];
  opinions?: Opinion[];

}

