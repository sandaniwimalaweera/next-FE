import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataSetFiltersComponent } from './data-set-filters.component';

describe('DataSetFiltersComponent', () => {
  let component: DataSetFiltersComponent;
  let fixture: ComponentFixture<DataSetFiltersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataSetFiltersComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DataSetFiltersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
