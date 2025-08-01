import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataModelVersionViewComponent } from './data-model-version-view.component';

describe('DataModelVersionViewComponent', () => {
  let component: DataModelVersionViewComponent;
  let fixture: ComponentFixture<DataModelVersionViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataModelVersionViewComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DataModelVersionViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
