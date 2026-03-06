import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjetSuiviComponent } from './projet-suivi.component';

describe('ProjetSuiviComponent', () => {
  let component: ProjetSuiviComponent;
  let fixture: ComponentFixture<ProjetSuiviComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProjetSuiviComponent]
    });
    fixture = TestBed.createComponent(ProjetSuiviComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
