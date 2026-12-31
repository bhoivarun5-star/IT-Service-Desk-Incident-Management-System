import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ContactSupportComponent } from './contact-support.component';

describe('ContactSupportComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContactSupportComponent],
      providers: [provideHttpClient()]
    }).compileComponents();
  });

  it('should create contact form with subject and message controls', () => {
    const fixture = TestBed.createComponent(ContactSupportComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
    expect(Object.keys(component.contactForm.controls)).toEqual(['subject', 'message']);
  });

  it('should toggle live chat modal when Start Chat is invoked', () => {
    const fixture = TestBed.createComponent(ContactSupportComponent);
    const component = fixture.componentInstance;
    expect(component.showLiveChat()).toBe(false);
    component.openLiveChat();
    expect(component.showLiveChat()).toBe(true);
  });
});
