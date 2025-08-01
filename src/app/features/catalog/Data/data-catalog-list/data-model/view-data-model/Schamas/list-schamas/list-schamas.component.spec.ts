import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListSchamasComponent } from './list-schamas.component';

describe('ListSchamasComponent', () => {
  let component: ListSchamasComponent;
  let fixture: ComponentFixture<ListSchamasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListSchamasComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ListSchamasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
