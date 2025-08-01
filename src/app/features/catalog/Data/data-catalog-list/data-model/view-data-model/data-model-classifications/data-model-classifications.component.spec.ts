import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataModelClassificationsComponent } from './data-model-classifications.component';

describe('DataModelClassificationsComponent', () => {
  let component: DataModelClassificationsComponent;
  let fixture: ComponentFixture<DataModelClassificationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataModelClassificationsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DataModelClassificationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
