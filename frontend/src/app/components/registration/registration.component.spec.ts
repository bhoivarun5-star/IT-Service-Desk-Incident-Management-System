import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { RegistrationComponent } from './registration.component';

describe('RegistrationComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegistrationComponent],
      providers: [provideRouter([]), provideHttpClient()]
    }).compileComponents();
  });

  it('should create the registration form with 7 controls', () => {
    const fixture = TestBed.createComponent(RegistrationComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
    expect(Object.keys(component.registrationForm.controls)).toEqual([
      'fullName',
      'email',
      'mobileNumber',
      'department',
      'role',
      'password',
      'confirmPassword'
    ]);
  });

  it('should flag passwordMismatch when passwords differ', () => {
    const fixture = TestBed.createComponent(RegistrationComponent);
    const component = fixture.componentInstance;
    component.registrationForm.patchValue({
      password: 'Password@123',
      confirmPassword: 'OtherPassword@123'
    });
    expect(component.registrationForm.hasError('passwordMismatch')).toBe(true);
  });
});
