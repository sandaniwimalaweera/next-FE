import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewSourceComponent } from './view-source.component';

describe('ViewSourceComponent', () => {
  let component: ViewSourceComponent;
  let fixture: ComponentFixture<ViewSourceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewSourceComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ViewSourceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
