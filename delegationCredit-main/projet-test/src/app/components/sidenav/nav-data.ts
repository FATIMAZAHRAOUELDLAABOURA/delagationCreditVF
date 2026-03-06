import { INavbarData } from "./helper";

export const navbarData: INavbarData[] = [
  {
    routeLink: 'dashboard',
    icon: 'fas fa-home',
    label: 'DASHBOARD'  
  },
  {
    routeLink: 'projet',
    icon: 'fas fa-layer-group',
    label: 'propose_and_track_projects',
    roles: ['ADMIN','COORDINATEUR']
 },
  {
    routeLink: 'avis',
    icon: 'fas fa-comment-dots me-2',
    label: 'AVIS',
    roles: ['ADMIN','DIRECTEUR']
  },
  {
    routeLink: 'comite-central',
    icon: 'fas fa-people-group',
    label: 'COMITE_CENTRAL',
    roles: ['ADMIN', 'CENTRALE'],
      items:[
      {
        routeLink: 'comite-central',
        label: 'delegation_of_funds',
        roles: ['ADMIN', 'CENTRALE']
      },
      {
        routeLink: 'comite-central-suivi',
        label: 'track_projects',
        roles: ['ADMIN', 'CENTRALE']
      }
    ]
  },
  {
    routeLink: 'user-list',
    icon: 'fas fa-user',
    label: 'Gestionutilisateur',
    roles: ['ADMIN']
  },
  {
    routeLink: 'parametrage',
    icon: 'fas fa-cogs',
    label: 'parametrage',
    roles: ['ADMIN', 'CENTRALE']
  },
  {
    routeLink: 'etat-region',
    icon: 'fas fa-file-signature',
    label: 'noteDelegation',
    roles: ['ADMIN', 'CENTRALE']
  },
  {
    routeLink: 'tableau-bord',
    icon: 'fas fa-chart-line',
    label: 'tableaubord',
    roles: ['ADMIN', 'CENTRALE']
  }
];
