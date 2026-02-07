#pragma once

#include "DTOs.hpp"
#include "Repository.hpp"
#include <memory>
#include <string>
#include <vector>

namespace openbooks::core {

class AccountingEngine {
public:
  explicit AccountingEngine(Repository &repo);

  // Calculation methods returning read-only DTOs
  auto getAllAccountBalances() -> std::vector<AccountBalanceDTO>;
  auto generateProfitLoss() -> ProfitLossDTO;
  auto generateBalanceSheet() -> BalanceSheetDTO;
  auto getSalesTrend() -> SalesTrendDTO;
  auto getExpenseBreakdown() -> ExpenseBreakdownDTO;

  // Transaction operations with double-entry validation
  struct Result {
    bool success;
    std::string message;
  };
  auto postJournalEntry(const JournalEntry &entry) -> Result;

private:
  Repository &repo_;
};

} // namespace openbooks::core
