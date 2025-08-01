import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CatalogAccordianComponent } from './catalog-accordian.component';

describe('CatalogAccordianComponent', () => {
  let component: CatalogAccordianComponent;
  let fixture: ComponentFixture<CatalogAccordianComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CatalogAccordianComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(CatalogAccordianComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
