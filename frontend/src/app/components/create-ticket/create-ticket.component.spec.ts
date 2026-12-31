import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { CreateTicketComponent } from './create-ticket.component';

describe('CreateTicketComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateTicketComponent],
      providers: [provideHttpClient()]
    }).compileComponents();
  });

  it('should create the ticket form with 4 controls', () => {
    const fixture = TestBed.createComponent(CreateTicketComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
    expect(Object.keys(component.ticketForm.controls)).toEqual([
      'category',
      'priority',
      'issueTitle',
      'description'
    ]);
  });

  it('should select category when clicking a Common Categories tile', () => {
    const fixture = TestBed.createComponent(CreateTicketComponent);
    const component = fixture.componentInstance;
    component.selectCategoryTile('Network');
    expect(component.ticketForm.controls.category.value).toBe('Network');
  });
});
