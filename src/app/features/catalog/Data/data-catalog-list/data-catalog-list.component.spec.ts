import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataCatalogListComponent } from './data-catalog-list.component';

describe('DataCatalogListComponent', () => {
  let component: DataCatalogListComponent;
  let fixture: ComponentFixture<DataCatalogListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataCatalogListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DataCatalogListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
