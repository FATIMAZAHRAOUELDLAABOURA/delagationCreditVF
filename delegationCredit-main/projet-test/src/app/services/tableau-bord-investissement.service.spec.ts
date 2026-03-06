import { TestBed } from '@angular/core/testing';

import { TableauBordInvestissementService } from './tableau-bord-investissement.service';

describe('TableauBordInvestissementService', () => {
  let service: TableauBordInvestissementService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TableauBordInvestissementService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
