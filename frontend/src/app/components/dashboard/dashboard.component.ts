import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { TicketService } from '../../services/ticket.service';
import { SupportMessageItem, SupportService } from '../../services/support.service';
import { TicketItem, TicketSummary } from '../../models/ticket.model';
import { CreateTicketComponent } from '../create-ticket/create-ticket.component';
import { MyTicketsComponent } from '../my-tickets/my-tickets.component';
import { KnowledgeBaseComponent } from '../knowledge-base/knowledge-base.component';
import { ContactSupportComponent } from '../contact-support/contact-support.component';
import { ProfileComponent } from '../profile/profile.component';

export type DashboardSection =
  | 'dashboard'
  | 'create-ticket'
  | 'my-tickets'
  | 'knowledge-base'
  | 'contact-support'
  | 'profile';

interface KbArticle {
  title: string;
  category: string;
  summary: string;
}

const ROLE_DISPLAY_MAP: Record<string, string> = {
  END_USER: 'Employee',
  IT_SUPPORT_AGENT: 'IT Support Agent',
  NETWORK_ENGINEER: 'Network Engineer',
  INCIDENT_MANAGER: 'Incident Manager',
  SYSTEM_ADMIN: 'System Administrator'
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CreateTicketComponent,
    MyTicketsComponent,
    KnowledgeBaseComponent,
    ContactSupportComponent,
    ProfileComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly ticketService = inject(TicketService);
  private readonly supportService = inject(SupportService);

  readonly currentUser = this.authService.currentUser;
  readonly activeSection = signal<DashboardSection>('dashboard');
  readonly sidebarCollapsed = signal(false);
  readonly showUserMenu = signal(false);
  readonly showNotifications = signal(false);

  readonly searchQuery = signal('');
  readonly statusFilter = signal<'ALL' | 'Resolved' | 'In Progress' | 'Open'>('ALL');
  readonly tickets = signal<TicketItem[]>([]);
  readonly supportMessages = signal<SupportMessageItem[]>([]);
  readonly summary = signal<TicketSummary>({ total: 0, resolved: 0, inProgress: 0, open: 0 });

  readonly ticketSuccessMessage = signal<string | null>(null);

  readonly kbArticles: KbArticle[] = [
    {
      title: 'How to Fix Office Wi-Fi & VPN Disconnections',
      category: 'Network',
      summary: 'Reset your VPN client credentials and flush DNS cache before reconnecting.'
    },
    {
      title: 'Re-syncing Outlook & Company Email Folders',
      category: 'Software',
      summary: 'Clear cached Exchange mode tokens and restart the desktop mail client.'
    },
    {
      title: 'Troubleshooting Floor Network Printers',
      category: 'Hardware',
      summary: 'Verify printer IP status and re-add the shared print queue from Devices & Printers.'
    }
  ];

  readonly displayName = computed(() => this.currentUser()?.fullName || 'Varun Bhoi');

  readonly displayRole = computed(() => {
    const rawRole = this.currentUser()?.role || 'END_USER';
    return ROLE_DISPLAY_MAP[rawRole] ?? rawRole;
  });

  readonly initials = computed(() => {
    const name = this.displayName().trim();
    const parts = name.split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  });

  readonly filteredTickets = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const status = this.statusFilter();

    return this.tickets().filter((ticket) => {
      const matchesStatus = status === 'ALL' || ticket.status.toLowerCase() === status.toLowerCase();
      const matchesQuery =
        !query ||
        ticket.ticketCode.toLowerCase().includes(query) ||
        ticket.issueTitle.toLowerCase().includes(query) ||
        ticket.category.toLowerCase().includes(query) ||
        ticket.priority.toLowerCase().includes(query) ||
        ticket.status.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  });

  readonly recentTickets = computed(() => this.filteredTickets().slice(0, 5));

  readonly filteredSupportMessages = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    return this.supportMessages().filter(
      (msg) =>
        !query ||
        msg.subject.toLowerCase().includes(query) ||
        msg.message.toLowerCase().includes(query)
    );
  });

  readonly notificationCount = computed(() => this.tickets().length + this.supportMessages().length);

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.ticketService.getMyTickets().subscribe((res) => {
      this.tickets.set(res.tickets);
      this.summary.set(res.summary);
    });
    this.supportService.getMyMessages().subscribe((msgs) => {
      this.supportMessages.set(msgs);
    });
  }

  loadTickets(): void {
    this.loadDashboardData();
  }

  setSection(section: DashboardSection): void {
    this.activeSection.set(section);
    this.showUserMenu.set(false);
    this.showNotifications.set(false);
    if (section === 'dashboard') {
      this.statusFilter.set('ALL');
      this.loadDashboardData();
    }
  }

  filterByCard(status: 'ALL' | 'Resolved' | 'In Progress' | 'Open'): void {
    this.statusFilter.set(status);
    this.activeSection.set('dashboard');
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update((c) => !c);
  }

  toggleUserMenu(): void {
    this.showUserMenu.update((v) => !v);
    this.showNotifications.set(false);
  }

  toggleNotifications(): void {
    this.showNotifications.update((v) => !v);
    this.showUserMenu.set(false);
  }

  onSearchInput(value: string): void {
    this.searchQuery.set(value);
  }

  onTicketCreated(created: TicketItem): void {
    this.ticketSuccessMessage.set(`Ticket ${created.ticketCode} created successfully.`);
    this.loadTickets();
    this.activeSection.set('dashboard');
  }

  onTicketStatusChanged(event: { ticketId: number; status: 'Open' | 'In Progress' | 'Resolved' }): void {
    this.ticketService.updateTicketStatus(event.ticketId, event.status).subscribe({
      next: (updated) => {
        this.ticketSuccessMessage.set(`Ticket ${updated.ticketCode} status updated to ${updated.status}.`);
        this.loadTickets();
      },
      error: () => {
        this.tickets.update((list) =>
          list.map((t) => (t.id === event.ticketId ? { ...t, status: event.status } : t))
        );
      }
    });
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

  priorityClass(priority: string): string {
    return `badge-priority-${priority.toLowerCase()}`;
  }

  statusClass(status: string): string {
    return `badge-status-${status.toLowerCase().replace(/\s+/g, '-')}`;
  }

  logout(): void {
    this.authService.logout();
  }
}
