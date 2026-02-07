#pragma once

#include "Money.hpp"
#include <cstdint>
#include <memory>
#include <string>
#include <vector>

namespace openbooks::core {

enum class AccountType { Asset, Liability, Equity, Income, Expense };

struct Account {
  std::string id;
  std::string name;
  AccountType type;
  Money balance{0LL};
};

struct JournalEntryLine {
  std::string account_id;
  Money amount{
      0LL}; // Positive for Debit, Negative for Credit (or vice versa depending
            // on type, but for simple balancing we'll sum these)

  // Helper builders for clarity
  static JournalEntryLine Debit(const std::string &acc_id, Money m) {
    return {acc_id, m};
  }
  static JournalEntryLine Credit(const std::string &acc_id, Money m) {
    return {acc_id, Money(-m.cents())};
  }
};

struct JournalEntry {
  std::string id;
  std::string date;
  std::string memo;
  std::vector<JournalEntryLine> lines;

  bool is_balanced() const {
    int64_t sum = 0;
    for (const auto &line : lines) {
      sum += line.amount.cents();
    }
    return sum == 0;
  }
};

} // namespace openbooks::core
