import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DataModelLinkComponent } from './data-model-link.component';

describe('DataModelLinkComponent', () => {
  let component: DataModelLinkComponent;
  let fixture: ComponentFixture<DataModelLinkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DataModelLinkComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DataModelLinkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
