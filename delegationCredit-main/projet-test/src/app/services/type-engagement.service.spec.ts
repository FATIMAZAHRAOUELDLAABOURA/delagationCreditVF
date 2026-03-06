import { TestBed } from '@angular/core/testing';

import { TypeEngagementService } from './type-engagement.service';

describe('TypeEngagementService', () => {
  let service: TypeEngagementService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TypeEngagementService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
