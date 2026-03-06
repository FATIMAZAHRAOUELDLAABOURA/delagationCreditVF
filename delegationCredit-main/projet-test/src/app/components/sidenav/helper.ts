import { Type } from "@angular/core";
import { CanActivate } from "@angular/router";

export interface INavbarData{
    routeLink: string;
    icon?: string;
    label: string;
    expanded?:boolean;
    items?: INavbarData[];
    roles?: string[]; 
}