import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataModelPoliciesComponent } from './data-model-policies.component';

describe('DataModelPoliciesComponent', () => {
  let component: DataModelPoliciesComponent;
  let fixture: ComponentFixture<DataModelPoliciesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataModelPoliciesComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DataModelPoliciesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
