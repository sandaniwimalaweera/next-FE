import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataSetListComponent } from './data-set-list.component';

describe('DataSetListComponent', () => {
  let component: DataSetListComponent;
  let fixture: ComponentFixture<DataSetListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataSetListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DataSetListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
