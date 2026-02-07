#pragma once

#include "Accounting.hpp"
#include <memory>
#include <optional>
#include <string>
#include <vector>

namespace openbooks::core {

class Repository {
public:
  explicit Repository(const std::string &db_path);
  ~Repository();

  // Prevent copying
  Repository(const Repository &) = delete;
  auto operator=(const Repository &) -> Repository & = delete;

  auto initialize_schema() -> bool;

  // Account operations
  auto add_account(const Account &account) -> bool;
  auto get_accounts() -> std::vector<Account>;
  auto get_account_by_id(const std::string &id) -> std::optional<Account>;

  // Journal Entry operations
  auto post_journal_entry(const JournalEntry &entry) -> bool;
  auto get_journal_entries() -> std::vector<JournalEntry>;

private:
  struct Impl;
  std::unique_ptr<Impl> impl_;
};

} // namespace openbooks::core
