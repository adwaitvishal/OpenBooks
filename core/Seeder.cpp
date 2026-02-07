#include "core/Seeder.hpp"
#include <string>
#include <vector>

namespace openbooks::core {

Seeder::Seeder(Repository &repo) : repo_(repo) {}

auto Seeder::seed_all() -> void {
  seed_accounts();
  seed_transactions();
}

auto Seeder::seed_accounts() -> void {
  // Assets
  repo_.add_account(
      {.id = "101", .name = "Main Bank Account", .type = AccountType::Asset});
  repo_.add_account(
      {.id = "102", .name = "Accounts Receivable", .type = AccountType::Asset});

  // Liabilities
  repo_.add_account({.id = "201",
                     .name = "Business Credit Card",
                     .type = AccountType::Liability});
  repo_.add_account({.id = "202",
                     .name = "Sales Tax Payable",
                     .type = AccountType::Liability});

  // Equity
  repo_.add_account({.id = "301",
                     .name = "Opening Balance Equity",
                     .type = AccountType::Equity});
  repo_.add_account(
      {.id = "302", .name = "Retained Earnings", .type = AccountType::Equity});

  // Income
  repo_.add_account(
      {.id = "401", .name = "Service Sales", .type = AccountType::Income});
  repo_.add_account(
      {.id = "402", .name = "Product Sales", .type = AccountType::Income});

  // Expenses
  repo_.add_account(
      {.id = "501", .name = "Office Rent", .type = AccountType::Expense});
  repo_.add_account({.id = "502",
                     .name = "Software Subscription",
                     .type = AccountType::Expense});
  repo_.add_account(
      {.id = "503", .name = "Marketing", .type = AccountType::Expense});
  repo_.add_account(
      {.id = "504", .name = "Utilities", .type = AccountType::Expense});
}

auto Seeder::seed_transactions() -> void {
  auto post = [&](const JournalEntry &entry) -> void {
    repo_.post_journal_entry(entry);
  };

  // 1. Opening Balance
  post(
      {.id = "TXN-001",
       .date = "2024-01-01",
       .memo = "Initial Investment",
       .lines = {
           JournalEntryLine::Debit(
               "101", Money(5000000LL)), // NOLINT(readability-magic-numbers)
           JournalEntryLine::Credit(
               "301", Money(5000000LL))}}); // NOLINT(readability-magic-numbers)

  // 2. Rent Payment
  post({.id = "TXN-002",
        .date = "2024-01-02",
        .memo = "January Rent",
        .lines = {
            JournalEntryLine::Debit(
                "501", Money(120000LL)), // NOLINT(readability-magic-numbers)
            JournalEntryLine::Credit(
                "101", Money(120000LL))}}); // NOLINT(readability-magic-numbers)

  // 3. Service Sale
  post({.id = "TXN-003",
        .date = "2024-01-05",
        .memo = "Web Design Service",
        .lines = {
            JournalEntryLine::Debit(
                "101", Money(250000LL)), // NOLINT(readability-magic-numbers)
            JournalEntryLine::Credit(
                "401", Money(250000LL))}}); // NOLINT(readability-magic-numbers)

  // 4. Software Bill
  post({.id = "TXN-004",
        .date = "2024-01-10",
        .memo = "Adobe Creative Cloud",
        .lines = {
            JournalEntryLine::Debit(
                "502", Money(5299LL)), // NOLINT(readability-magic-numbers)
            JournalEntryLine::Credit(
                "201", Money(5299LL))}}); // NOLINT(readability-magic-numbers)

  // 5. Marketing Expense
  post({.id = "TXN-005",
        .date = "2024-01-15",
        .memo = "Google Ads",
        .lines = {
            JournalEntryLine::Debit(
                "503", Money(50000LL)), // NOLINT(readability-magic-numbers)
            JournalEntryLine::Credit(
                "201", Money(50000LL))}}); // NOLINT(readability-magic-numbers)

  // 6. Utility Bill
  post({.id = "TXN-006",
        .date = "2024-01-20",
        .memo = "Electricity Bill",
        .lines = {
            JournalEntryLine::Debit(
                "504", Money(15000LL)), // NOLINT(readability-magic-numbers)
            JournalEntryLine::Credit(
                "101", Money(15000LL))}}); // NOLINT(readability-magic-numbers)

  // 7. Large Sales Deposit
  post(
      {.id = "TXN-007",
       .date = "2024-02-01",
       .memo = "Bulk Product Order",
       .lines = {
           JournalEntryLine::Debit(
               "101", Money(1000000LL)), // NOLINT(readability-magic-numbers)
           JournalEntryLine::Credit(
               "402", Money(1000000LL))}}); // NOLINT(readability-magic-numbers)

  // 8. Credit Card Payment
  post({.id = "TXN-008",
        .date = "2024-02-05",
        .memo = "Pay off Credit Card",
        .lines = {
            JournalEntryLine::Debit(
                "201", Money(55299LL)), // NOLINT(readability-magic-numbers)
            JournalEntryLine::Credit(
                "101", Money(55299LL))}}); // NOLINT(readability-magic-numbers)

  // 9. Subscription Renewal
  post({.id = "TXN-009",
        .date = "2024-02-10",
        .memo = "Github Copilot Business",
        .lines = {
            JournalEntryLine::Debit(
                "502", Money(1900LL)), // NOLINT(readability-magic-numbers)
            JournalEntryLine::Credit(
                "101", Money(1900LL))}}); // NOLINT(readability-magic-numbers)

  // 10. Service Income
  post({.id = "TXN-010",
        .date = "2024-02-12",
        .memo = "Consulting Fee",
        .lines = {
            JournalEntryLine::Debit(
                "101", Money(150000LL)), // NOLINT(readability-magic-numbers)
            JournalEntryLine::Credit(
                "401", Money(150000LL))}}); // NOLINT(readability-magic-numbers)

  // 11. March Transactions
  post({.id = "TXN-011",
        .date = "2024-03-01",
        .memo = "Service Income",
        .lines = {
            JournalEntryLine::Debit(
                "101", Money(300000LL)), // NOLINT(readability-magic-numbers)
            JournalEntryLine::Credit(
                "401", Money(300000LL))}}); // NOLINT(readability-magic-numbers)
  post({.id = "TXN-012",
        .date = "2024-03-05",
        .memo = "Office Supplies",
        .lines = {
            JournalEntryLine::Debit(
                "503", Money(20000LL)), // NOLINT(readability-magic-numbers)
            JournalEntryLine::Credit(
                "101", Money(20000LL))}}); // NOLINT(readability-magic-numbers)

  // 12. April Transactions
  post({.id = "TXN-013",
        .date = "2024-04-01",
        .memo = "Product Sales",
        .lines = {
            JournalEntryLine::Debit(
                "101", Money(450000LL)), // NOLINT(readability-magic-numbers)
            JournalEntryLine::Credit(
                "402", Money(450000LL))}}); // NOLINT(readability-magic-numbers)
  post({.id = "TXN-014",
        .date = "2024-04-10",
        .memo = "Marketing Campaign",
        .lines = {
            JournalEntryLine::Debit(
                "503", Money(80000LL)), // NOLINT(readability-magic-numbers)
            JournalEntryLine::Credit(
                "201", Money(80000LL))}}); // NOLINT(readability-magic-numbers)

  // 13. May Transactions
  post({.id = "TXN-015",
        .date = "2024-05-01",
        .memo = "Service Income",
        .lines = {
            JournalEntryLine::Debit(
                "101", Money(600000LL)), // NOLINT(readability-magic-numbers)
            JournalEntryLine::Credit(
                "401", Money(600000LL))}}); // NOLINT(readability-magic-numbers)
  post({.id = "TXN-016",
        .date = "2024-05-15",
        .memo = "Software Licenses",
        .lines = {
            JournalEntryLine::Debit(
                "502", Money(30000LL)), // NOLINT(readability-magic-numbers)
            JournalEntryLine::Credit(
                "101", Money(30000LL))}}); // NOLINT(readability-magic-numbers)

  // 14. June Transactions
  post({.id = "TXN-017",
        .date = "2024-06-01",
        .memo = "Product Sales",
        .lines = {
            JournalEntryLine::Debit(
                "101", Money(800000LL)), // NOLINT(readability-magic-numbers)
            JournalEntryLine::Credit(
                "402", Money(800000LL))}}); // NOLINT(readability-magic-numbers)
  post({.id = "TXN-018",
        .date = "2024-06-12",
        .memo = "Quarterly Maintenance",
        .lines = {
            JournalEntryLine::Debit(
                "504", Money(25000LL)), // NOLINT(readability-magic-numbers)
            JournalEntryLine::Credit(
                "101", Money(25000LL))}}); // NOLINT(readability-magic-numbers)
}

} // namespace openbooks::core
