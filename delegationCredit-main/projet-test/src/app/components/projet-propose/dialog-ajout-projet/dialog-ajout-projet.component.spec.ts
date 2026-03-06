import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogAjoutProjetComponent } from './dialog-ajout-projet.component';

describe('DialogAjoutProjetComponent', () => {
  let component: DialogAjoutProjetComponent;
  let fixture: ComponentFixture<DialogAjoutProjetComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DialogAjoutProjetComponent]
    });
    fixture = TestBed.createComponent(DialogAjoutProjetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
