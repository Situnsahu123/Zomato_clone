import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RestaurentDeatilsComponent } from './restaurent-deatils.component';

describe('RestaurentDeatilsComponent', () => {
  let component: RestaurentDeatilsComponent;
  let fixture: ComponentFixture<RestaurentDeatilsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RestaurentDeatilsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RestaurentDeatilsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
