import { Component, EventEmitter, Input, Output, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface KbCategoryItem {
  name: string;
  key: 'hardware' | 'software' | 'network' | 'email' | 'account' | 'printing' | 'security' | 'others';
  count: number;
}

export interface KbArticleItem {
  id: string;
  title: string;
  summary: string;
  category: string;
  viewsLabel: string;
  viewsCount: number;
  readMinutes: number;
  iconType: 'printer' | 'email' | 'network' | 'software' | 'security' | 'account' | 'hardware';
  steps: string[];
}

export interface KbQuickLink {
  label: string;
  icon: 'lock' | 'download' | 'printer' | 'network';
  articleId: string;
}

@Component({
  selector: 'app-knowledge-base',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './knowledge-base.component.html',
  styleUrl: './knowledge-base.component.scss'
})
export class KnowledgeBaseComponent {
  private readonly externalSearchSignal = signal('');

  @Input() set externalSearch(value: string) {
    this.externalSearchSignal.set(value ?? '');
  }

  @Output() contactSupportClicked = new EventEmitter<void>();

  readonly selectedCategory = signal<string | null>(null);
  readonly highlightedCategory = signal<string>('Hardware');
  readonly articleSearch = signal('');
  readonly sortBy = signal<'views' | 'readTime' | 'title'>('views');
  readonly activeArticle = signal<KbArticleItem | null>(null);

  readonly categories: KbCategoryItem[] = [
    { name: 'Hardware', key: 'hardware', count: 12 },
    { name: 'Software', key: 'software', count: 14 },
    { name: 'Network', key: 'network', count: 10 },
    { name: 'Email', key: 'email', count: 8 },
    { name: 'Account & Access', key: 'account', count: 6 },
    { name: 'Printing', key: 'printing', count: 7 },
    { name: 'Security', key: 'security', count: 5 },
    { name: 'Others', key: 'others', count: 4 }
  ];

  readonly articles: KbArticleItem[] = [
    {
      id: 'printer-not-working',
      title: 'Printer Not Working?',
      summary: 'Learn how to fix common printer issues like paper jams, connection problems and driver errors.',
      category: 'Hardware',
      viewsLabel: '2.5k views',
      viewsCount: 2500,
      readMinutes: 5,
      iconType: 'printer',
      steps: [
        'Check power cables and confirm the printer shows Ready on the display panel.',
        'Open the paper tray and gently clear any jammed paper along the roller path.',
        'Verify your computer is on the same corporate Wi-Fi or LAN subnet as the printer.',
        'Open Settings > Printers & Scanners and restart the Print Spooler or reinstall the driver.'
      ]
    },
    {
      id: 'email-not-syncing',
      title: 'Email Not Syncing?',
      summary: 'Steps to resolve email syncing issues in Outlook and other email clients.',
      category: 'Email',
      viewsLabel: '1.8k views',
      viewsCount: 1800,
      readMinutes: 4,
      iconType: 'email',
      steps: [
        'Confirm internet connectivity and verify Outlook is not set to Work Offline.',
        'Sign out and re-authenticate your corporate SSO session if prompted.',
        'Clear cached Exchange mode OST tokens in Account Settings > Data Files.',
        'Restart Outlook and click Send/Receive All Folders to force a fresh sync.'
      ]
    },
    {
      id: 'slow-internet',
      title: 'Slow Internet Connection?',
      summary: 'Troubleshoot slow network issues and improve your internet speed.',
      category: 'Network',
      viewsLabel: '1.2k views',
      viewsCount: 1200,
      readMinutes: 3,
      iconType: 'network',
      steps: [
        'Disconnect and reconnect to the 5GHz corporate wireless SSID or plug in Ethernet.',
        'Pause large cloud backups or OS updates consuming background bandwidth.',
        'Run ipconfig /flushdns in terminal and reconnect your corporate VPN profile.',
        'If latency remains above 150ms, raise a Network ticket with your floor/desk location.'
      ]
    },
    {
      id: 'reset-password',
      title: 'How to Reset Your Corporate Password',
      summary: 'Step-by-step instructions to safely reset or unlock your company account password.',
      category: 'Account & Access',
      viewsLabel: '2.1k views',
      viewsCount: 2100,
      readMinutes: 3,
      iconType: 'account',
      steps: [
        'Open the Self-Service Password Portal and verify your identity with MFA.',
        'Choose a strong passphrase with at least 12 characters including symbols.',
        'Wait 2 minutes for Active Directory replication, then lock and unlock your laptop.'
      ]
    },
    {
      id: 'install-software',
      title: 'Installing Approved Company Software',
      summary: 'Request and install pre-approved tools from the Company Software Center.',
      category: 'Software',
      viewsLabel: '1.5k views',
      viewsCount: 1500,
      readMinutes: 4,
      iconType: 'software',
      steps: [
        'Launch Software Center from the Start menu while connected to the office network or VPN.',
        'Search for the required application and click Install.',
        'For licensed software not listed, create a Software ticket for manager approval.'
      ]
    },
    {
      id: 'printer-setup-guide',
      title: 'Floor Printer Setup Guide',
      summary: 'Add shared office network printers on Windows and macOS workstations.',
      category: 'Printing',
      viewsLabel: '1.1k views',
      viewsCount: 1100,
      readMinutes: 4,
      iconType: 'printer',
      steps: [
        'Locate the printer hostname printed on the front label (e.g., FL3-PRT-02).',
        'Open Add Printer > Select shared printer by name and enter \\\\printsrv\\FL3-PRT-02.',
        'Print a test page to confirm duplex and badge-release settings.'
      ]
    },
    {
      id: 'phishing-security',
      title: 'Reporting Suspicious Emails & Phishing',
      summary: 'Identify suspicious links and escalate security alerts to the InfoSec team.',
      category: 'Security',
      viewsLabel: '980 views',
      viewsCount: 980,
      readMinutes: 3,
      iconType: 'security',
      steps: [
        'Do not click links or download attachments from unknown external senders.',
        'Use the Report Phish button in Outlook to forward headers directly to InfoSec.',
        'If credentials were entered, immediately reset your password and contact IT Support.'
      ]
    },
    {
      id: 'general-desk-faq',
      title: 'IT Equipment & Peripheral Requests',
      summary: 'Request monitors, headsets, docking stations, and ergonomic accessories.',
      category: 'Others',
      viewsLabel: '760 views',
      viewsCount: 760,
      readMinutes: 2,
      iconType: 'hardware',
      steps: [
        'Open Create Ticket and choose Hardware or Others as the category.',
        'Specify your office desk number or shipping address for remote staff.',
        'IT Asset Management will confirm stock and delivery within 1 business day.'
      ]
    }
  ];

  readonly quickLinks: KbQuickLink[] = [
    { label: 'Reset Your Password', icon: 'lock', articleId: 'reset-password' },
    { label: 'Install Software', icon: 'download', articleId: 'install-software' },
    { label: 'Printer Setup Guide', icon: 'printer', articleId: 'printer-setup-guide' },
    { label: 'Network Troubleshooting', icon: 'network', articleId: 'slow-internet' }
  ];

  readonly filteredArticles = computed(() => {
    const selected = this.selectedCategory();
    const localQuery = this.articleSearch().trim().toLowerCase();
    const globalQuery = this.externalSearchSignal().trim().toLowerCase();
    const query = localQuery || globalQuery;
    const sort = this.sortBy();

    const matched = this.articles.filter((article) => {
      const matchesCategory = !selected || article.category.toLowerCase() === selected.toLowerCase();
      const matchesQuery =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.summary.toLowerCase().includes(query) ||
        article.category.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });

    const sorted = [...matched].sort((a, b) => {
      if (sort === 'readTime') {
        return a.readMinutes - b.readMinutes;
      }
      if (sort === 'title') {
        return a.title.localeCompare(b.title);
      }
      return b.viewsCount - a.viewsCount;
    });

    // When unfiltered on initial view, present the top 3 featured articles first
    if (!selected && !query && sort === 'views') {
      return sorted.slice(0, 3);
    }
    return sorted;
  });

  selectCategory(name: string): void {
    this.highlightedCategory.set(name);
    if (this.selectedCategory() === name) {
      this.selectedCategory.set(null);
    } else {
      this.selectedCategory.set(name);
    }
  }

  onSearchChange(value: string): void {
    this.articleSearch.set(value);
  }

  onSortChange(value: string): void {
    if (value === 'readTime' || value === 'title' || value === 'views') {
      this.sortBy.set(value);
    }
  }

  openArticle(article: KbArticleItem): void {
    this.activeArticle.set(article);
  }

  openQuickLink(articleId: string): void {
    const found = this.articles.find((a) => a.id === articleId);
    if (found) {
      this.activeArticle.set(found);
    }
  }

  closeArticle(): void {
    this.activeArticle.set(null);
  }

  onContactSupport(): void {
    this.contactSupportClicked.emit();
  }

  badgeClass(category: string): string {
    switch (category.toLowerCase()) {
      case 'email':
        return 'tag-email';
      case 'network':
        return 'tag-network';
      case 'security':
        return 'tag-security';
      default:
        return 'tag-hardware';
    }
  }
}
