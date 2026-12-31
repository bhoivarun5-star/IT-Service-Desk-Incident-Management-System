import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { ProfileComponent } from './profile.component';

describe('ProfileComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileComponent],
      providers: [provideRouter([]), provideHttpClient()]
    }).compileComponents();
  });

  it('should create the profile form with personal info controls', () => {
    const fixture = TestBed.createComponent(ProfileComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
    expect(Object.keys(component.profileForm.controls)).toEqual([
      'fullName',
      'employeeId',
      'email',
      'mobileNumber',
      'department',
      'designation',
      'location',
      'bio'
    ]);
  });

  it('should switch tabs when setTab is called', () => {
    const fixture = TestBed.createComponent(ProfileComponent);
    const component = fixture.componentInstance;
    expect(component.activeTab()).toBe('personal');
    component.setTab('account');
    expect(component.activeTab()).toBe('account');
  });
});
