import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiCatalogListComponent } from './ai-catalog-list.component';

describe('AiCatalogListComponent', () => {
  let component: AiCatalogListComponent;
  let fixture: ComponentFixture<AiCatalogListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AiCatalogListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(AiCatalogListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
