#include "core/AccountingEngine.hpp"
#include <format>
#include <map>
#include <sqlite3.h>

namespace openbooks::core {

AccountingEngine::AccountingEngine(Repository &repo) : repo_(repo) {}

// A helper to format AccountType enum to string
auto to_string(AccountType type) -> std::string {
  switch (type) {
  case AccountType::Asset:
    return "Asset";
  case AccountType::Liability:
    return "Liability";
  case AccountType::Equity:
    return "Equity";
  case AccountType::Income:
    return "Income";
  case AccountType::Expense:
    return "Expense";
  default:
    return "Unknown";
  }
}

auto AccountingEngine::getAllAccountBalances()
    -> std::vector<AccountBalanceDTO> {
  auto accounts = repo_.get_accounts();
  std::vector<AccountBalanceDTO> dtos;
  dtos.reserve(accounts.size());

  for (const auto &acc : accounts) {
    dtos.push_back({.id = acc.id,
                    .name = acc.name,
                    .type = to_string(acc.type),
                    .balance = acc.balance.to_string()});
  }
  return dtos;
}

auto AccountingEngine::generateProfitLoss() -> ProfitLossDTO {
  ProfitLossDTO result;
  auto accounts = repo_.get_accounts();

  for (const auto &acc : accounts) {
    AccountBalanceDTO dto{.id = acc.id,
                          .name = acc.name,
                          .type = to_string(acc.type),
                          .balance = acc.balance.to_string()};
    if (acc.type == AccountType::Income) {
      result.total_income -=
          acc.balance; // Income is a credit balance (negative)
      result.income_accounts.push_back(dto);
    } else if (acc.type == AccountType::Expense) {
      result.total_expenses +=
          acc.balance; // Expenses are debit balances (positive)
      result.expense_accounts.push_back(dto);
    }
  }
  result.net_profit = result.total_income - result.total_expenses;
  return result;
}

auto AccountingEngine::generateBalanceSheet() -> BalanceSheetDTO {
  BalanceSheetDTO result;
  auto accounts = repo_.get_accounts();

  for (const auto &acc : accounts) {
    AccountBalanceDTO dto{.id = acc.id,
                          .name = acc.name,
                          .type = to_string(acc.type),
                          .balance = acc.balance.to_string()};
    if (acc.type == AccountType::Asset) {
      result.total_assets += acc.balance;
      result.asset_accounts.push_back(dto);
    } else if (acc.type == AccountType::Liability) {
      result.total_liabilities += acc.balance;
      result.liability_accounts.push_back(dto);
    } else if (acc.type == AccountType::Equity) {
      result.total_equity += acc.balance;
      result.equity_accounts.push_back(dto);
    }
  }
  return result;
}

auto AccountingEngine::getSalesTrend() -> SalesTrendDTO {
  SalesTrendDTO result;
  auto entries = repo_.get_journal_entries();
  auto accounts = repo_.get_accounts();

  // Map to store monthly totals: "YYYY-MM" -> total
  std::map<std::string, Money> monthly_sales;

  for (const auto &entry : entries) {
    std::string month =
        entry.date.substr(0, 7); // NOLINT(readability-magic-numbers)
    for (const auto &line : entry.lines) {
      for (const auto &acc : accounts) {
        if (acc.id == line.account_id && acc.type == AccountType::Income) {
          // Income is credit, so subtract to get positive sales figure
          monthly_sales[month] -= line.amount;
        }
      }
    }
  }

  // Convert map to sorted DTO points
  for (const auto &[label, amount] : monthly_sales) {
    result.points.push_back({.label = label, .amount = amount});
  }

  // Ensure we have at least some data points for the graph if empty
  if (result.points.empty()) {
    result.points.push_back({.label = "No Data", .amount = Money(0LL)});
  }

  return result;
}

auto AccountingEngine::getExpenseBreakdown() -> ExpenseBreakdownDTO {
  ExpenseBreakdownDTO result;
  auto accounts = repo_.get_accounts();
  Money total_expenses(0LL);

  for (const auto &acc : accounts) {
    if (acc.type == AccountType::Expense && acc.balance.cents() > 0) {
      total_expenses += acc.balance;
      result.categories.push_back(
          {.name = acc.name, .amount = acc.balance, .percentage = 0.0});
    }
  }

  result.total_expenses = total_expenses;

  // Calculate percentages
  if (total_expenses.cents() > 0) {
    for (auto &cat : result.categories) {
      cat.percentage = static_cast<double>(cat.amount.cents()) /
                       static_cast<double>(total_expenses.cents());
    }
  }

  return result;
}

auto AccountingEngine::postJournalEntry(const JournalEntry &entry) -> Result {
  if (!entry.is_balanced()) {
    return {.success = false,
            .message = "Transaction does not balance (Debits != Credits)"};
  }

  if (repo_.post_journal_entry(entry)) {
    return {.success = true, .message = "Success"};
  }
  return {.success = false, .message = "Database error: Failed to post entry"};
}

} // namespace openbooks::core
