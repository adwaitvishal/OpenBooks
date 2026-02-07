#include "core/Accounting.hpp"
#include "core/AccountingEngine.hpp"
#include "core/Repository.hpp"
#include <filesystem>
#include <gtest/gtest.h>


using namespace openbooks::core;

TEST(AccountingTests, MoneyOperations) {
  constexpr int64_t one_dollar_cents = 100LL;
  constexpr int64_t fifty_cents = 50LL;
  constexpr int64_t sum_cents = 150LL;

  Money money_one(one_dollar_cents); // NOLINT(readability-identifier-length)
  Money money_two(fifty_cents);      // NOLINT(readability-identifier-length)

  Money sum = money_one + money_two;
  EXPECT_EQ(sum.cents(), sum_cents);

  Money diff = money_one - money_two;
  EXPECT_EQ(diff.cents(), fifty_cents);
}

TEST(AccountingTests, EngineReportLogic) {
  const std::string db_name = "test_engine.db";
  if (std::filesystem::exists(db_name)) {
    std::filesystem::remove(db_name);
  }

  {
    Repository repo(db_name);
    repo.initialize_schema();
    AccountingEngine engine(repo);

    // Setup accounts
    repo.add_account({.id = "101", .name = "Cash", .type = AccountType::Asset});
    repo.add_account(
        {.id = "401", .name = "Sales", .type = AccountType::Income});
    repo.add_account(
        {.id = "501", .name = "Rent", .type = AccountType::Expense});

    constexpr int64_t income_amount = 500000LL;
    constexpr int64_t expense_amount = 100000LL;
    constexpr int64_t net_profit = 400000LL;

    // Post transactions to create balances
    JournalEntry sale{
        .id = "SALE-1",
        .date = "2024-01-01",
        .memo = "Service Sale",
        .lines = {JournalEntryLine::Debit("101", Money(income_amount)),
                  JournalEntryLine::Credit("401", Money(income_amount))}};
    engine.postJournalEntry(sale);

    JournalEntry rent{
        .id = "RENT-1",
        .date = "2024-01-02",
        .memo = "Rent Payment",
        .lines = {JournalEntryLine::Debit("501", Money(expense_amount)),
                  JournalEntryLine::Credit("101", Money(expense_amount))}};
    engine.postJournalEntry(rent);

    auto profit_loss = engine.generateProfitLoss();
    EXPECT_EQ(profit_loss.total_income.cents(), income_amount);
    EXPECT_EQ(profit_loss.total_expenses.cents(), expense_amount);
    EXPECT_EQ(profit_loss.net_profit.cents(), net_profit);
  }

  if (std::filesystem::exists(db_name)) {
    std::filesystem::remove(db_name);
  }
}

auto main(int argc, char **argv) -> int {
  ::testing::InitGoogleTest(&argc, argv);
  return RUN_ALL_TESTS();
}
