import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateDataModelComponent } from './create-data-model.component';

describe('CreateDataModelComponent', () => {
  let component: CreateDataModelComponent;
  let fixture: ComponentFixture<CreateDataModelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateDataModelComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CreateDataModelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
