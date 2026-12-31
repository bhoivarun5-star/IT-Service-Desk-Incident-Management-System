export interface TicketItem {
  id: number;
  ticketCode: string;
  issueTitle: string;
  category: string;
  priority: 'High' | 'Medium' | 'Low' | string;
  status: 'Open' | 'In Progress' | 'Resolved' | string;
  description?: string;
  attachmentName?: string | null;
  attachmentSize?: number | null;
  createdAt: string;
}

export interface TicketSummary {
  total: number;
  resolved: number;
  inProgress: number;
  open: number;
}

export interface MyTicketsResponse {
  summary: TicketSummary;
  tickets: TicketItem[];
}

export interface CreateTicketPayload {
  issueTitle: string;
  category: string;
  priority: 'High' | 'Medium' | 'Low';
  description: string;
  attachment?: File | null;
}
