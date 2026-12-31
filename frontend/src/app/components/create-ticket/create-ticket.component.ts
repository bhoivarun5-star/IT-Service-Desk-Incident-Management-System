import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { TicketService } from '../../services/ticket.service';
import { TicketItem } from '../../models/ticket.model';
import { ApiErrorResponse } from '../../models/auth.model';

export interface CategoryTile {
  name: string;
  key: 'hardware' | 'software' | 'network' | 'database' | 'security' | 'others';
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

@Component({
  selector: 'app-create-ticket',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-ticket.component.html',
  styleUrl: './create-ticket.component.scss'
})
export class CreateTicketComponent {
  private readonly fb = inject(FormBuilder);
  private readonly ticketService = inject(TicketService);

  @Output() ticketCreated = new EventEmitter<TicketItem>();

  readonly categories: CategoryTile[] = [
    { name: 'Hardware', key: 'hardware' },
    { name: 'Software', key: 'software' },
    { name: 'Network', key: 'network' },
    { name: 'Database', key: 'database' },
    { name: 'Security', key: 'security' },
    { name: 'Others', key: 'others' }
  ];

  readonly priorities: Array<'Low' | 'Medium' | 'High'> = ['Low', 'Medium', 'High'];

  readonly quickHelpTips = [
    'Be specific about your issue.',
    'Select the correct category.',
    'Choose the appropriate priority.',
    'Attach relevant screenshots (if possible).'
  ];

  readonly selectedFile = signal<File | null>(null);
  readonly isDragOver = signal(false);
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly ticketForm = this.fb.nonNullable.group({
    category: ['', [Validators.required]],
    priority: ['', [Validators.required]],
    issueTitle: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(160)]],
    description: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(1000)]]
  });

  isFieldInvalid(field: keyof typeof this.ticketForm.controls): boolean {
    const control = this.ticketForm.controls[field];
    return control.invalid && (control.dirty || control.touched);
  }

  selectCategoryTile(categoryName: string): void {
    this.ticketForm.controls.category.setValue(categoryName);
    this.ticketForm.controls.category.markAsDirty();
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

  removeSelectedFile(event: Event): void {
    event.stopPropagation();
    this.selectedFile.set(null);
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  resetForm(): void {
    this.errorMessage.set(null);
    this.selectedFile.set(null);
    this.ticketForm.reset({
      category: '',
      priority: '',
      issueTitle: '',
      description: ''
    });
  }

  onSubmit(): void {
    this.errorMessage.set(null);
    if (this.ticketForm.invalid) {
      this.ticketForm.markAllAsTouched();
      return;
    }

    const raw = this.ticketForm.getRawValue();
    this.isSubmitting.set(true);

    this.ticketService
      .createTicket({
        category: raw.category,
        priority: raw.priority as 'High' | 'Medium' | 'Low',
        issueTitle: raw.issueTitle,
        description: raw.description,
        attachment: this.selectedFile()
      })
      .subscribe({
        next: (created) => {
          this.isSubmitting.set(false);
          this.resetForm();
          this.ticketCreated.emit(created);
        },
        error: (err: HttpErrorResponse) => {
          this.isSubmitting.set(false);
          const apiError = err.error as ApiErrorResponse | undefined;
          this.errorMessage.set(
            apiError?.message ?? 'Could not submit ticket. Please verify the Spring Boot backend is running.'
          );
        }
      });
  }

  private handleFile(file: File | null): void {
    if (!file) {
      return;
    }
    this.errorMessage.set(null);
    if (file.size > MAX_FILE_SIZE_BYTES) {
      this.errorMessage.set('Attachment exceeds the 5MB maximum size limit.');
      return;
    }
    this.selectedFile.set(file);
  }
}
