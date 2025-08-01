import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewDataSetComponent } from './view-data-set.component';

describe('ViewDataSetComponent', () => {
  let component: ViewDataSetComponent;
  let fixture: ComponentFixture<ViewDataSetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewDataSetComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ViewDataSetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
