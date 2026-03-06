import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EtatRegionComponent } from './etat-region.component';

describe('EtatRegionComponent', () => {
  let component: EtatRegionComponent;
  let fixture: ComponentFixture<EtatRegionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EtatRegionComponent]
    });
    fixture = TestBed.createComponent(EtatRegionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
