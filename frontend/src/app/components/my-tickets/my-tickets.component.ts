import { Component, EventEmitter, Input, Output, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TicketItem, TicketSummary } from '../../models/ticket.model';

export type StatusFilterOption = 'ALL' | 'Open' | 'In Progress' | 'Resolved';

@Component({
  selector: 'app-my-tickets',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './my-tickets.component.html',
  styleUrl: './my-tickets.component.scss'
})
export class MyTicketsComponent {
  private readonly ticketsSignal = signal<TicketItem[]>([]);
  private readonly summarySignal = signal<TicketSummary>({ total: 0, resolved: 0, inProgress: 0, open: 0 });
  private readonly globalSearchSignal = signal('');

  @Input() set tickets(value: TicketItem[]) {
    this.ticketsSignal.set(value ?? []);
    this.currentPage.set(1);
  }

  @Input() set summary(value: TicketSummary) {
    this.summarySignal.set(value ?? { total: 0, resolved: 0, inProgress: 0, open: 0 });
  }

  @Input() set externalSearch(value: string) {
    this.globalSearchSignal.set(value ?? '');
    this.currentPage.set(1);
  }

  @Output() statusChange = new EventEmitter<{ ticketId: number; status: 'Open' | 'In Progress' | 'Resolved' }>();

  readonly statusFilter = signal<StatusFilterOption>('ALL');
  readonly localSearch = signal('');
  readonly showFilterMenu = signal(false);
  readonly categoryFilter = signal<string>('ALL');
  readonly priorityFilter = signal<string>('ALL');

  readonly openMenuTicketId = signal<number | null>(null);
  readonly selectedTicket = signal<TicketItem | null>(null);
  readonly currentPage = signal(1);
  readonly pageSize = 5;

  readonly summaryData = this.summarySignal.asReadonly();

  readonly availableCategories = ['ALL', 'Hardware', 'Software', 'Network', 'Database', 'Security', 'Others'];
  readonly availablePriorities = ['ALL', 'High', 'Medium', 'Low'];

  readonly filteredTickets = computed(() => {
    const status = this.statusFilter();
    const category = this.categoryFilter();
    const priority = this.priorityFilter();
    const localQuery = this.localSearch().trim().toLowerCase();
    const globalQuery = this.globalSearchSignal().trim().toLowerCase();
    const query = localQuery || globalQuery;

    return this.ticketsSignal().filter((ticket) => {
      const matchesStatus = status === 'ALL' || ticket.status.toLowerCase() === status.toLowerCase();
      const matchesCategory = category === 'ALL' || ticket.category.toLowerCase() === category.toLowerCase();
      const matchesPriority = priority === 'ALL' || ticket.priority.toLowerCase() === priority.toLowerCase();
      const matchesQuery =
        !query ||
        ticket.ticketCode.toLowerCase().includes(query) ||
        ticket.issueTitle.toLowerCase().includes(query) ||
        (ticket.description ?? '').toLowerCase().includes(query) ||
        ticket.category.toLowerCase().includes(query);

      return matchesStatus && matchesCategory && matchesPriority && matchesQuery;
    });
  });

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredTickets().length / this.pageSize)));

  readonly pageNumbers = computed(() =>
    Array.from({ length: this.totalPages() }, (_, idx) => idx + 1)
  );

  readonly paginatedTickets = computed(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const start = (page - 1) * this.pageSize;
    return this.filteredTickets().slice(start, start + this.pageSize);
  });

  readonly rangeStart = computed(() => {
    if (this.filteredTickets().length === 0) {
      return 0;
    }
    const page = Math.min(this.currentPage(), this.totalPages());
    return (page - 1) * this.pageSize + 1;
  });

  readonly rangeEnd = computed(() => {
    const total = this.filteredTickets().length;
    if (total === 0) {
      return 0;
    }
    const page = Math.min(this.currentPage(), this.totalPages());
    return Math.min(page * this.pageSize, total);
  });

  setStatusFilter(status: StatusFilterOption): void {
    this.statusFilter.set(status);
    this.currentPage.set(1);
    this.openMenuTicketId.set(null);
  }

  onLocalSearch(value: string): void {
    this.localSearch.set(value);
    this.currentPage.set(1);
  }

  toggleFilterMenu(): void {
    this.showFilterMenu.update((v) => !v);
    this.openMenuTicketId.set(null);
  }

  setCategoryFilter(cat: string): void {
    this.categoryFilter.set(cat);
    this.currentPage.set(1);
  }

  setPriorityFilter(prio: string): void {
    this.priorityFilter.set(prio);
    this.currentPage.set(1);
  }

  clearExtraFilters(): void {
    this.categoryFilter.set('ALL');
    this.priorityFilter.set('ALL');
    this.localSearch.set('');
    this.statusFilter.set('ALL');
    this.currentPage.set(1);
    this.showFilterMenu.set(false);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  openDetails(ticket: TicketItem): void {
    this.selectedTicket.set(ticket);
    this.openMenuTicketId.set(null);
  }

  closeDetails(): void {
    this.selectedTicket.set(null);
  }

  toggleActionMenu(ticketId: number): void {
    this.openMenuTicketId.update((current) => (current === ticketId ? null : ticketId));
  }

  changeStatus(ticket: TicketItem, status: 'Open' | 'In Progress' | 'Resolved'): void {
    this.openMenuTicketId.set(null);
    if (this.selectedTicket()?.id === ticket.id) {
      this.selectedTicket.set({ ...ticket, status });
    }
    this.statusChange.emit({ ticketId: ticket.id, status });
  }

  formatDatePart(iso: string): string {
    const d = new Date(iso);
    return Number.isNaN(d.getTime())
      ? iso
      : d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  }

  formatTimePart(iso: string): string {
    const d = new Date(iso);
    return Number.isNaN(d.getTime())
      ? ''
      : d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  categoryKey(category: string): string {
    return category.trim().toLowerCase();
  }

  priorityClass(priority: string): string {
    return `badge-priority-${priority.toLowerCase()}`;
  }

  statusClass(status: string): string {
    return `badge-status-${status.toLowerCase().replace(/\s+/g, '-')}`;
  }
}
