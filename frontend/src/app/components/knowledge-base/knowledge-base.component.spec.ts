import { TestBed } from '@angular/core/testing';
import { KnowledgeBaseComponent } from './knowledge-base.component';

describe('KnowledgeBaseComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KnowledgeBaseComponent]
    }).compileComponents();
  });

  it('should create the Knowledge Base with 3 featured articles initially', () => {
    const fixture = TestBed.createComponent(KnowledgeBaseComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
    expect(component.filteredArticles().length).toBe(3);
  });

  it('should filter articles when a category is selected', () => {
    const fixture = TestBed.createComponent(KnowledgeBaseComponent);
    const component = fixture.componentInstance;
    component.selectCategory('Email');
    expect(component.filteredArticles().length).toBe(1);
    expect(component.filteredArticles()[0].title).toBe('Email Not Syncing?');
  });
});
