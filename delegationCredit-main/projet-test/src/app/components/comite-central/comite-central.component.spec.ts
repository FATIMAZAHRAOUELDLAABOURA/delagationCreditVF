import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComiteCentralComponent } from './comite-central.component';

describe('ComiteCentralComponent', () => {
  let component: ComiteCentralComponent;
  let fixture: ComponentFixture<ComiteCentralComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ComiteCentralComponent]
    });
    fixture = TestBed.createComponent(ComiteCentralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
