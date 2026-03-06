import { User } from "./user";

export class Opinion {
  idOpinion?: number;          
  commentaire?: string; 
  decision?: string;         
  montantPropose?: number;     
  dateOpinion?: string;      
  visible?: boolean;
  username?: string; 
  user?:User;     

}
