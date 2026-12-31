import { TestBed } from '@angular/core/testing';
import { MyTicketsComponent } from './my-tickets.component';
import { TicketItem, TicketSummary } from '../../models/ticket.model';

const SAMPLE_TICKETS: TicketItem[] = [
  {
    id: 3,
    ticketCode: 'TKT-1003',
    issueTitle: 'Printer not working',
    category: 'Hardware',
    priority: 'Medium',
    status: 'In Progress',
    createdAt: '2026-12-27T10:15:00'
  },
  {
    id: 2,
    ticketCode: 'TKT-1002',
    issueTitle: 'Email not syncing',
    category: 'Software',
    priority: 'Low',
    status: 'Resolved',
    createdAt: '2026-12-26T15:40:00'
  },
  {
    id: 1,
    ticketCode: 'TKT-1001',
    issueTitle: 'Network issue',
    category: 'Network',
    priority: 'High',
    status: 'Open',
    createdAt: '2026-12-25T13:20:00'
  }
];

const SAMPLE_SUMMARY: TicketSummary = { total: 3, resolved: 1, inProgress: 1, open: 1 };

describe('MyTicketsComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyTicketsComponent]
    }).compileComponents();
  });

  it('should filter tickets by status tab', () => {
    const fixture = TestBed.createComponent(MyTicketsComponent);
    const component = fixture.componentInstance;
    component.tickets = SAMPLE_TICKETS;
    component.summary = SAMPLE_SUMMARY;

    expect(component.filteredTickets().length).toBe(3);

    component.setStatusFilter('Resolved');
    expect(component.filteredTickets().length).toBe(1);
    expect(component.filteredTickets()[0].ticketCode).toBe('TKT-1002');
  });

  it('should filter tickets by search query', () => {
    const fixture = TestBed.createComponent(MyTicketsComponent);
    const component = fixture.componentInstance;
    component.tickets = SAMPLE_TICKETS;

    component.onLocalSearch('TKT-1001');
    expect(component.filteredTickets().length).toBe(1);
    expect(component.filteredTickets()[0].issueTitle).toBe('Network issue');
  });
});
