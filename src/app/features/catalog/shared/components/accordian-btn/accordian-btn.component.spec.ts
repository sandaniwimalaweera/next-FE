import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccordianBtnComponent } from './accordian-btn.component';

describe('AccordianBtnComponent', () => {
  let component: AccordianBtnComponent;
  let fixture: ComponentFixture<AccordianBtnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccordianBtnComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AccordianBtnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
