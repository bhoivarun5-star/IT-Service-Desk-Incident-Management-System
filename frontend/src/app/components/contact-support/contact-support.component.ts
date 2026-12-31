import { Component, ElementRef, EventEmitter, Output, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { SupportService } from '../../services/support.service';
import { ApiErrorResponse } from '../../models/auth.model';

interface ChatMessage {
  sender: 'agent' | 'user';
  text: string;
  time: string;
}

const MAX_SUPPORT_FILE_BYTES = 10 * 1024 * 1024;

@Component({
  selector: 'app-contact-support',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './contact-support.component.html',
  styleUrl: './contact-support.component.scss'
})
export class ContactSupportComponent {
  private readonly fb = inject(FormBuilder);
  private readonly supportService = inject(SupportService);

  @Output() createTicketClicked = new EventEmitter<void>();
  @Output() messageSent = new EventEmitter<void>();
  @ViewChild('messageInput') messageInput?: ElementRef<HTMLTextAreaElement>;

  readonly subjects = [
    'General IT Inquiry',
    'Ticket Follow-up',
    'Software Access Request',
    'Hardware Replacement',
    'Network / VPN Issue',
    'Account & Password Help'
  ];

  readonly selectedFile = signal<File | null>(null);
  readonly isDragOver = signal(false);
  readonly isSubmitting = signal(false);
  readonly successMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly callBanner = signal<string | null>(null);

  readonly showLiveChat = signal(false);
  readonly chatDraft = signal('');
  readonly chatMessages = signal<ChatMessage[]>([
    {
      sender: 'agent',
      text: 'Hi! Welcome to IT Service Desk Live Chat. How can we help you today?',
      time: 'Just now'
    }
  ]);

  readonly contactForm = this.fb.nonNullable.group({
    subject: ['', [Validators.required]],
    message: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(2000)]]
  });

  isFieldInvalid(field: keyof typeof this.contactForm.controls): boolean {
    const control = this.contactForm.controls[field];
    return control.invalid && (control.dirty || control.touched);
  }

  onCreateTicket(): void {
    this.createTicketClicked.emit();
  }

  onCallNow(): void {
    this.callBanner.set('IT Support Hotline: +91 98765 43210 (Mon–Fri, 9:00 AM – 6:00 PM | 24/7 Critical)');
  }

  onEmailUs(): void {
    if (!this.contactForm.controls.subject.value) {
      this.contactForm.controls.subject.setValue('General IT Inquiry');
    }
    this.messageInput?.nativeElement?.focus();
  }

  openLiveChat(): void {
    this.showLiveChat.set(true);
  }

  closeLiveChat(): void {
    this.showLiveChat.set(false);
  }

  sendChatReply(): void {
    const text = this.chatDraft().trim();
    if (!text) {
      return;
    }
    this.chatMessages.update((msgs) => [
      ...msgs,
      { sender: 'user', text, time: 'Now' },
      {
        sender: 'agent',
        text: 'Thanks for sharing those details. An IT specialist has received your request and will assist shortly.',
        time: 'Now'
      }
    ]);
    this.chatDraft.set('');
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.handleFile(file);
    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragOver.set(false);
    const file = event.dataTransfer?.files?.[0] ?? null;
    this.handleFile(file);
  }

  removeFile(event: Event): void {
    event.stopPropagation();
    this.selectedFile.set(null);
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  onSubmit(): void {
    this.successMessage.set(null);
    this.errorMessage.set(null);

    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    const raw = this.contactForm.getRawValue();
    this.isSubmitting.set(true);

    this.supportService
      .sendMessage({
        subject: raw.subject,
        message: raw.message,
        attachment: this.selectedFile()
      })
      .subscribe({
        next: (res) => {
          this.isSubmitting.set(false);
          this.successMessage.set(res.confirmation ?? 'Your message has been sent to our IT Support team.');
          this.selectedFile.set(null);
          this.contactForm.reset({ subject: '', message: '' });
          this.messageSent.emit();
        },
        error: (err: HttpErrorResponse) => {
          this.isSubmitting.set(false);
          const apiError = err.error as ApiErrorResponse | undefined;
          this.errorMessage.set(
            apiError?.message ?? 'Unable to send message. Please make sure the Spring Boot backend is running.'
          );
        }
      });
  }

  private handleFile(file: File | null): void {
    if (!file) {
      return;
    }
    this.errorMessage.set(null);
    if (file.size > MAX_SUPPORT_FILE_BYTES) {
      this.errorMessage.set('Attachment exceeds the 10MB maximum size limit.');
      return;
    }
    this.selectedFile.set(file);
  }
}
