import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModifierCentralDialogComponent } from './modifier-central-dialog.component';

describe('ModifierCentralDialogComponent', () => {
  let component: ModifierCentralDialogComponent;
  let fixture: ComponentFixture<ModifierCentralDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ModifierCentralDialogComponent]
    });
    fixture = TestBed.createComponent(ModifierCentralDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
