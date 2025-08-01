import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataModelComplianceComponent } from './data-model-compliance.component';

describe('DataModelComplianceComponent', () => {
  let component: DataModelComplianceComponent;
  let fixture: ComponentFixture<DataModelComplianceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataModelComplianceComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DataModelComplianceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
