import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, FormsModule, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { ProfileData, ProfileService } from '../../services/profile.service';
import { ApiErrorResponse } from '../../models/auth.model';

type ProfileTab = 'personal' | 'account' | 'notifications' | 'activity';

function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  const next = group.get('newPassword')?.value;
  const confirm = group.get('confirmNewPassword')?.value;
  if (!next || !confirm) {
    return null;
  }
  return next === confirm ? null : { passwordMismatch: true };
}

const ROLE_DISPLAY_MAP: Record<string, string> = {
  END_USER: 'Employee',
  IT_SUPPORT_AGENT: 'IT Support Agent',
  NETWORK_ENGINEER: 'Network Engineer',
  INCIDENT_MANAGER: 'Incident Manager',
  SYSTEM_ADMIN: 'System Administrator'
};

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly profileService = inject(ProfileService);

  readonly activeTab = signal<ProfileTab>('personal');
  readonly avatarPreviewUrl = signal<string | null>(null);
  readonly isSavingProfile = signal(false);
  readonly isChangingPassword = signal(false);

  readonly successMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly passwordSuccess = signal<string | null>(null);
  readonly passwordError = signal<string | null>(null);

  readonly departments = [
    'IT Department',
    'IT Support',
    'Infrastructure & Network',
    'Engineering',
    'Cybersecurity',
    'Human Resources',
    'Finance',
    'Operations'
  ];

  readonly designations = [
    'Software Engineer',
    'IT Support Specialist',
    'Network Engineer',
    'System Administrator',
    'Incident Manager',
    'Employee'
  ];

  readonly notifyEmail = signal(true);
  readonly notifyTicketUpdates = signal(true);
  readonly notifySms = signal(false);

  readonly profileData = signal<ProfileData>({
    id: this.authService.currentUser()?.id ?? 1,
    fullName: this.authService.currentUser()?.fullName ?? 'varun bhoi',
    email: this.authService.currentUser()?.email ?? 'varun.bhoi@company.com',
    mobileNumber: '+91 98765 43210',
    department: this.authService.currentUser()?.department ?? 'IT Department',
    role: this.authService.currentUser()?.role ?? 'END_USER',
    employeeId: 'EMP-1024',
    designation: 'Software Engineer',
    location: 'Bangalore, India',
    bio: 'Passionate about technology and IT support services.',
    notifyEmail: true,
    notifyTicketUpdates: true,
    notifySms: false,
    createdAt: '2026-12-27T10:15:00'
  });

  readonly profileForm = this.fb.nonNullable.group({
    fullName: [this.profileData().fullName, [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    employeeId: [this.profileData().employeeId, [Validators.maxLength(30)]],
    email: [this.profileData().email],
    mobileNumber: [this.profileData().mobileNumber, [Validators.required, Validators.pattern(/^[+]?[0-9\s\-()]{7,15}$/)]],
    department: [this.profileData().department, [Validators.required]],
    designation: [this.profileData().designation, [Validators.required]],
    location: [this.profileData().location, [Validators.maxLength(120)]],
    bio: [this.profileData().bio, [Validators.maxLength(200)]]
  });

  readonly passwordForm = this.fb.nonNullable.group(
    {
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmNewPassword: ['', [Validators.required]]
    },
    { validators: passwordsMatch }
  );

  readonly displayName = computed(() => this.profileData().fullName || 'varun bhoi');

  readonly displayRole = computed(() => {
    const raw = this.profileData().role || 'END_USER';
    return ROLE_DISPLAY_MAP[raw] ?? raw;
  });

  readonly initials = computed(() => {
    const parts = this.displayName().trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return this.displayName().slice(0, 2).toUpperCase();
  });

  readonly bioLength = computed(() => this.profileForm.controls.bio.value?.length ?? 0);

  readonly activityEntries = computed(() => [
    {
      title: 'Signed in to IT Service Desk Portal',
      detail: `Session verified for ${this.profileData().email}`,
      time: this.formattedLastLogin()
    },
    {
      title: 'Profile details synchronized',
      detail: `Department: ${this.profileData().department} • ${this.profileData().designation}`,
      time: 'Today'
    },
    {
      title: 'Account registered',
      detail: `Employee ID ${this.profileData().employeeId} activated`,
      time: this.formattedCreatedDate()
    }
  ]);

  ngOnInit(): void {
    this.profileService.getProfile().subscribe({
      next: (data) => {
        this.applyProfileData(data);
      },
      error: () => {
        // Keep current session fallback when offline/unmocked in unit tests
      }
    });
  }

  setTab(tab: ProfileTab): void {
    this.activeTab.set(tab);
    this.successMessage.set(null);
    this.errorMessage.set(null);
    this.passwordSuccess.set(null);
    this.passwordError.set(null);
  }

  onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.avatarPreviewUrl.set(reader.result);
        this.saveProfile();
      }
    };
    reader.readAsDataURL(file);
    input.value = '';
  }

  isFieldInvalid(field: keyof typeof this.profileForm.controls): boolean {
    const control = this.profileForm.controls[field];
    return control.invalid && (control.dirty || control.touched);
  }

  saveProfile(): void {
    this.successMessage.set(null);
    this.errorMessage.set(null);

    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    const raw = this.profileForm.getRawValue();
    this.isSavingProfile.set(true);

    this.profileService
      .updateProfile({
        fullName: raw.fullName,
        mobileNumber: raw.mobileNumber,
        department: raw.department,
        employeeId: raw.employeeId,
        designation: raw.designation,
        location: raw.location,
        bio: raw.bio,
        avatarUrl: this.avatarPreviewUrl(),
        notifyEmail: this.notifyEmail(),
        notifyTicketUpdates: this.notifyTicketUpdates(),
        notifySms: this.notifySms()
      })
      .subscribe({
        next: (updated) => {
          this.isSavingProfile.set(false);
          this.applyProfileData(updated);
          this.authService.updateCurrentUser({
            fullName: updated.fullName,
            department: updated.department
          });
          this.successMessage.set('Profile updated successfully.');
        },
        error: (err: HttpErrorResponse) => {
          this.isSavingProfile.set(false);
          const apiError = err.error as ApiErrorResponse | undefined;
          this.errorMessage.set(
            apiError?.message ?? 'Could not update profile. Please verify the backend is running.'
          );
        }
      });
  }

  savePreferences(): void {
    this.saveProfile();
  }

  submitPasswordChange(): void {
    this.passwordSuccess.set(null);
    this.passwordError.set(null);

    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.isChangingPassword.set(true);
    this.profileService.changePassword(this.passwordForm.getRawValue()).subscribe({
      next: (res) => {
        this.isChangingPassword.set(false);
        this.passwordSuccess.set(res.message);
        this.passwordForm.reset({
          currentPassword: '',
          newPassword: '',
          confirmNewPassword: ''
        });
      },
      error: (err: HttpErrorResponse) => {
        this.isChangingPassword.set(false);
        const apiError = err.error as ApiErrorResponse | undefined;
        this.passwordError.set(apiError?.message ?? 'Could not change password.');
      }
    });
  }

  formattedLastLogin(): string {
    const now = new Date();
    const datePart = now.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const timePart = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    return `${datePart} \u2022 ${timePart}`;
  }

  formattedCreatedDate(): string {
    const d = new Date(this.profileData().createdAt);
    return Number.isNaN(d.getTime())
      ? 'Dec 27, 2026'
      : d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
  }

  private applyProfileData(data: ProfileData): void {
    this.profileData.set(data);
    this.avatarPreviewUrl.set(data.avatarUrl ?? null);
    this.notifyEmail.set(data.notifyEmail);
    this.notifyTicketUpdates.set(data.notifyTicketUpdates);
    this.notifySms.set(data.notifySms);

    if (data.department && !this.departments.includes(data.department)) {
      this.departments.unshift(data.department);
    }
    if (data.designation && !this.designations.includes(data.designation)) {
      this.designations.unshift(data.designation);
    }

    this.profileForm.patchValue({
      fullName: data.fullName,
      employeeId: data.employeeId || 'EMP-1024',
      email: data.email,
      mobileNumber: data.mobileNumber,
      department: data.department,
      designation: data.designation || 'Software Engineer',
      location: data.location || 'Bangalore, India',
      bio: data.bio ?? ''
    });
  }
}
