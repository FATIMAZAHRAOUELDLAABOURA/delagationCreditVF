import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TableauBordInvestissementComponent } from './tableau-bord-investissement.component';

describe('TableauBordInvestissementComponent', () => {
  let component: TableauBordInvestissementComponent;
  let fixture: ComponentFixture<TableauBordInvestissementComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TableauBordInvestissementComponent]
    });
    fixture = TestBed.createComponent(TableauBordInvestissementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
