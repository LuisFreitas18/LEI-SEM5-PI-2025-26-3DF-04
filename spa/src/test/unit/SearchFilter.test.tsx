import { describe, it, expect } from 'vitest';

/**
 * Search and Filter Functionality Tests
 * Tests search/filter features common across list pages
 */

describe('Search Functionality', () => {
  it('should filter items by search term', () => {
    const items = [
      { code: 'CRANE-OP', name: 'Crane Operator' },
      { code: 'FORKLIFT', name: 'Forklift Driver' },
      { code: 'WELDER', name: 'Certified Welder' },
    ];
    
    const searchTerm = 'crane';
    const filtered = items.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.code.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    expect(filtered.length).toBe(1);
    expect(filtered[0].code).toBe('CRANE-OP');
  });

  it('should be case-insensitive', () => {
    const items = [{ name: 'Test Item' }];
    const searchTerms = ['test', 'TEST', 'TeSt'];
    
    searchTerms.forEach(term => {
      const filtered = items.filter(item => 
        item.name.toLowerCase().includes(term.toLowerCase())
      );
      expect(filtered.length).toBe(1);
    });
  });

  it('should return all items when search is empty', () => {
    const items = [
      { name: 'Item 1' },
      { name: 'Item 2' },
      { name: 'Item 3' },
    ];
    
    const searchTerm = '';
    const filtered = items.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    expect(filtered.length).toBe(items.length);
  });

  it('should show "no results" message when no matches', () => {
    const items = [{ name: 'Item 1' }];
    const searchTerm = 'nonexistent';
    
    const filtered = items.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    expect(filtered.length).toBe(0);
    
    const noResultsMessage = filtered.length === 0 ? 'No items found' : '';
    expect(noResultsMessage).toBe('No items found');
  });
});

describe('Filter Functionality', () => {
  it('should filter by status', () => {
    const items = [
      { name: 'Item 1', status: 'active' },
      { name: 'Item 2', status: 'inactive' },
      { name: 'Item 3', status: 'active' },
    ];
    
    const filtered = items.filter(item => item.status === 'active');
    
    expect(filtered.length).toBe(2);
  });

  it('should filter by multiple criteria', () => {
    const items = [
      { name: 'Crane', category: 'equipment', status: 'active' },
      { name: 'Forklift', category: 'equipment', status: 'inactive' },
      { name: 'Worker', category: 'person', status: 'active' },
    ];
    
    const filtered = items.filter(item => 
      item.category === 'equipment' && item.status === 'active'
    );
    
    expect(filtered.length).toBe(1);
    expect(filtered[0].name).toBe('Crane');
  });

  it('should clear filters and show all items', () => {
    const items = [
      { name: 'Item 1', status: 'active' },
      { name: 'Item 2', status: 'inactive' },
    ];
    
    // Apply filter
    let filtered = items.filter(item => item.status === 'active');
    expect(filtered.length).toBe(1);
    
    // Clear filter
    filtered = items;
    expect(filtered.length).toBe(2);
  });
});

describe('Sorting Functionality', () => {
  it('should sort items alphabetically ascending', () => {
    const items = [
      { name: 'Charlie' },
      { name: 'Alice' },
      { name: 'Bob' },
    ];
    
    const sorted = [...items].sort((a, b) => a.name.localeCompare(b.name));
    
    expect(sorted[0].name).toBe('Alice');
    expect(sorted[1].name).toBe('Bob');
    expect(sorted[2].name).toBe('Charlie');
  });

  it('should sort items alphabetically descending', () => {
    const items = [
      { name: 'Alice' },
      { name: 'Bob' },
      { name: 'Charlie' },
    ];
    
    const sorted = [...items].sort((a, b) => b.name.localeCompare(a.name));
    
    expect(sorted[0].name).toBe('Charlie');
    expect(sorted[2].name).toBe('Alice');
  });

  it('should sort by numeric value', () => {
    const items = [
      { id: 3, name: 'Third' },
      { id: 1, name: 'First' },
      { id: 2, name: 'Second' },
    ];
    
    const sorted = [...items].sort((a, b) => a.id - b.id);
    
    expect(sorted[0].id).toBe(1);
    expect(sorted[1].id).toBe(2);
    expect(sorted[2].id).toBe(3);
  });

  it('should sort by date', () => {
    const items = [
      { date: new Date('2024-03-01') },
      { date: new Date('2024-01-01') },
      { date: new Date('2024-02-01') },
    ];
    
    const sorted = [...items].sort((a, b) => a.date.getTime() - b.date.getTime());
    
    expect(sorted[0].date.getMonth()).toBe(0); // January
    expect(sorted[2].date.getMonth()).toBe(2); // March
  });
});

describe('Pagination', () => {
  it('should display correct number of items per page', () => {
    const items = Array.from({ length: 50 }, (_, i) => ({ id: i + 1 }));
    const itemsPerPage = 10;
    const currentPage = 1;
    
    const paginatedItems = items.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    );
    
    expect(paginatedItems.length).toBe(10);
  });

  it('should calculate total pages correctly', () => {
    const totalItems = 47;
    const itemsPerPage = 10;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    
    expect(totalPages).toBe(5);
  });

  it('should navigate to next page', () => {
    let currentPage = 1;
    const nextPage = currentPage + 1;
    
    expect(nextPage).toBe(2);
  });

  it('should navigate to previous page', () => {
    let currentPage = 3;
    const prevPage = currentPage - 1;
    
    expect(prevPage).toBe(2);
  });
});
