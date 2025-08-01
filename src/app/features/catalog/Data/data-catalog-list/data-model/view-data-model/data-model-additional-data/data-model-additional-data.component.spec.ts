import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataModelAdditionalDataComponent } from './data-model-additional-data.component';

describe('DataModelAdditionalDataComponent', () => {
  let component: DataModelAdditionalDataComponent;
  let fixture: ComponentFixture<DataModelAdditionalDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataModelAdditionalDataComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DataModelAdditionalDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
