/**
 * JournalEntry tests - Verify double-entry invariants
 */

import { JournalEntry, Money } from '../../src/engine/index.js';

describe('JournalEntry', () => {
  test('creates valid balanced entry', () => {
    const entry = new JournalEntry({
      id: 'je-001',
      date: new Date('2024-01-01'),
      description: 'Test transaction',
      lineItems: [
        {
          accountCode: '1000',
          debit: Money.fromMajorUnits(100, 'USD')
        },
        {
          accountCode: '2000',
          credit: Money.fromMajorUnits(100, 'USD')
        }
      ]
    });

    expect(entry.id).toBe('je-001');
    expect(entry.lineItems.length).toBe(2);
    expect(entry.getTotalDebits().equals(entry.getTotalCredits())).toBe(true);
  });

  test('rejects unbalanced entry', () => {
    expect(() => {
      new JournalEntry({
        id: 'je-002',
        date: new Date(),
        description: 'Unbalanced',
        lineItems: [
          {
            accountCode: '1000',
            debit: Money.fromMajorUnits(100, 'USD')
          },
          {
            accountCode: '2000',
            credit: Money.fromMajorUnits(50, 'USD')
          }
        ]
      });
    }).toThrow('not balanced');
  });

  test('rejects entry with less than 2 line items', () => {
    expect(() => {
      new JournalEntry({
        id: 'je-003',
        date: new Date(),
        description: 'Single line',
        lineItems: [
          {
            accountCode: '1000',
            debit: Money.fromMajorUnits(100, 'USD')
          }
        ]
      });
    }).toThrow('at least 2 line items');
  });

  test('rejects line item with both debit and credit', () => {
    expect(() => {
      new JournalEntry({
        id: 'je-004',
        date: new Date(),
        description: 'Invalid line item',
        lineItems: [
          {
            accountCode: '1000',
            debit: Money.fromMajorUnits(100, 'USD'),
            credit: Money.fromMajorUnits(100, 'USD')
          },
          {
            accountCode: '2000',
            credit: Money.fromMajorUnits(100, 'USD')
          }
        ]
      });
    }).toThrow('cannot have both debit and credit');
  });

  test('rejects mixed currencies', () => {
    expect(() => {
      new JournalEntry({
        id: 'je-005',
        date: new Date(),
        description: 'Mixed currencies',
        lineItems: [
          {
            accountCode: '1000',
            debit: Money.fromMajorUnits(100, 'USD')
          },
          {
            accountCode: '2000',
            credit: Money.fromMajorUnits(100, 'EUR')
          }
        ]
      });
    }).toThrow('same currency');
  });

  test('entry is immutable', () => {
    const entry = new JournalEntry({
      id: 'je-006',
      date: new Date(),
      description: 'Immutable test',
      lineItems: [
        {
          accountCode: '1000',
          debit: Money.fromMajorUnits(100, 'USD')
        },
        {
          accountCode: '2000',
          credit: Money.fromMajorUnits(100, 'USD')
        }
      ]
    });

    expect(() => {
      (entry.lineItems as any).push({ accountCode: '3000' });
    }).toThrow();
  });
});

