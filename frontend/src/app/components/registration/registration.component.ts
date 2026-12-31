import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import {
  AuthService,
  DEFAULT_REGISTRATION_OPTIONS
} from '../../services/auth.service';
import { ApiErrorResponse, RoleOption } from '../../models/auth.model';
import { AuthShellComponent } from '../auth-shell/auth-shell.component';

function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;
  if (!password || !confirmPassword) {
    return null;
  }
  return password === confirmPassword ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-registration',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AuthShellComponent],
  templateUrl: './registration.component.html',
  styleUrl: './registration.component.scss'
})
export class RegistrationComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);

  readonly departments = signal<string[]>(DEFAULT_REGISTRATION_OPTIONS.departments);
  readonly roles = signal<RoleOption[]>(DEFAULT_REGISTRATION_OPTIONS.roles);

  readonly showPassword = signal(false);
  readonly showConfirmPassword = signal(false);
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);

  readonly registrationForm = this.fb.nonNullable.group(
    {
      fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
      mobileNumber: ['', [Validators.required, Validators.pattern(/^[+]?[0-9\s\-()]{7,15}$/)]],
      department: ['', [Validators.required]],
      role: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    },
    { validators: passwordsMatchValidator }
  );

  ngOnInit(): void {
    this.authService.getRegistrationOptions().subscribe((options) => {
      if (options.departments?.length) {
        this.departments.set(options.departments);
      }
      if (options.roles?.length) {
        this.roles.set(options.roles);
      }
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword.update((visible) => !visible);
  }

  isFieldInvalid(fieldName: keyof typeof this.registrationForm.controls): boolean {
    const control = this.registrationForm.controls[fieldName];
    return control.invalid && (control.dirty || control.touched);
  }

  get hasPasswordMismatch(): boolean {
    const confirmControl = this.registrationForm.controls.confirmPassword;
    return (
      this.registrationForm.hasError('passwordMismatch') &&
      (confirmControl.dirty || confirmControl.touched)
    );
  }

  onSubmit(): void {
    this.errorMessage.set(null);
    this.successMessage.set(null);

    if (this.registrationForm.invalid) {
      this.registrationForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.authService.register(this.registrationForm.getRawValue()).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        this.successMessage.set(
          `${res.message} Welcome, ${res.fullName}. You can now sign in with your email.`
        );
        this.registrationForm.reset({
          fullName: '',
          email: '',
          mobileNumber: '',
          department: '',
          role: '',
          password: '',
          confirmPassword: ''
        });
      },
      error: (err: HttpErrorResponse) => {
        this.isSubmitting.set(false);
        const apiError = err.error as ApiErrorResponse | undefined;
        if (apiError?.fieldErrors) {
          const firstFieldMessage = Object.values(apiError.fieldErrors)[0];
          this.errorMessage.set(firstFieldMessage || apiError.message);
          return;
        }
        this.errorMessage.set(
          apiError?.message ??
            'Registration failed. Please verify the Spring Boot backend is running on port 8080.'
        );
      }
    });
  }
}
