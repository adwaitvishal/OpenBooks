#pragma once

#include "Money.hpp"
#include <string>
#include <vector>


namespace openbooks::core {

struct AccountBalanceDTO {
  std::string id;
  std::string name;
  std::string type;
  std::string balance; // Formatted string for UI
};

struct ProfitLossDTO {
  Money total_income;
  Money total_expenses;
  Money net_profit;
  std::vector<AccountBalanceDTO> income_accounts;
  std::vector<AccountBalanceDTO> expense_accounts;
};

struct BalanceSheetDTO {
  Money total_assets;
  Money total_liabilities;
  Money total_equity;
  std::vector<AccountBalanceDTO> asset_accounts;
  std::vector<AccountBalanceDTO> liability_accounts;
  std::vector<AccountBalanceDTO> equity_accounts;
};

struct SalesTrendPoint {
  std::string label; // e.g., "Jan", "Feb"
  Money amount;
};

struct SalesTrendDTO {
  std::vector<SalesTrendPoint> points;
};

struct ExpenseCategoryDTO {
  std::string name;
  Money amount;
  double percentage;
};

struct ExpenseBreakdownDTO {
  std::vector<ExpenseCategoryDTO> categories;
  Money total_expenses;
};

} // namespace openbooks::core
