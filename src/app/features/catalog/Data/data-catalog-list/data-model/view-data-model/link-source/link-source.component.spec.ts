import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LinkSourceComponent } from './link-source.component';

describe('LinkSourceComponent', () => {
  let component: LinkSourceComponent;
  let fixture: ComponentFixture<LinkSourceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LinkSourceComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LinkSourceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
