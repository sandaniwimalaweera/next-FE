import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SidebarDataEditorComponent } from './sidebar-data-editor.component';

describe('SidebarDataEditorComponent', () => {
  let component: SidebarDataEditorComponent;
  let fixture: ComponentFixture<SidebarDataEditorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarDataEditorComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SidebarDataEditorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
