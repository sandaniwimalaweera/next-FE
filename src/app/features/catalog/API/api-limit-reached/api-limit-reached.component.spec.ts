import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApiLimitReachedComponent } from './api-limit-reached.component';

describe('ApiLimitReachedComponent', () => {
  let component: ApiLimitReachedComponent;
  let fixture: ComponentFixture<ApiLimitReachedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApiLimitReachedComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ApiLimitReachedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
