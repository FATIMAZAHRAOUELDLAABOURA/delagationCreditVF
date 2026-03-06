import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filterRubriques'
})
export class FilterRubriquesPipe implements PipeTransform {

  transform(rubriques: any[], type: string): any[] {
    if (!rubriques) return [];
    return rubriques.filter(r => r.typeRubrique === type);
  }

}

