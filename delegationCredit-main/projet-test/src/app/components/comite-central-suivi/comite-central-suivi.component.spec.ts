import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComiteCentralSuiviComponent } from './comite-central-suivi.component';

describe('ComiteCentralSuiviComponent', () => {
  let component: ComiteCentralSuiviComponent;
  let fixture: ComponentFixture<ComiteCentralSuiviComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ComiteCentralSuiviComponent]
    });
    fixture = TestBed.createComponent(ComiteCentralSuiviComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
