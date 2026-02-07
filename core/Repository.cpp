#include "core/Repository.hpp"
#include <format>
#include <iostream>
#include <sqlite3.h>
#include <system_error>

namespace openbooks::core {

struct Repository::Impl {
  sqlite3 *db = nullptr;

  explicit Impl(const std::string &db_path) {
    if (sqlite3_open(db_path.c_str(), &db) != SQLITE_OK) {
      std::cerr << "Failed to open database: " << sqlite3_errmsg(db) << '\n';
    }
  }

  ~Impl() {
    if (db != nullptr) {
      sqlite3_close(db);
    }
  }

  [[nodiscard]] auto execute(const std::string &sql) const -> bool {
    char *err_msg = nullptr;
    if (sqlite3_exec(db, sql.c_str(), nullptr, nullptr, &err_msg) !=
        SQLITE_OK) {
      std::string err = err_msg;
      sqlite3_free(err_msg);
      std::cerr << "SQL error: " << err << '\n';
      return false;
    }
    return true;
  }
};

Repository::Repository(const std::string &db_path)
    : impl_(std::make_unique<Impl>(db_path)) {}

Repository::~Repository() = default;

auto Repository::initialize_schema() -> bool {
  return impl_->execute(R"(
        CREATE TABLE IF NOT EXISTS Accounts (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            type INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS JournalEntries (
            id TEXT PRIMARY KEY,
            date TEXT NOT NULL,
            memo TEXT
        );
        CREATE TABLE IF NOT EXISTS LedgerLines (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            journal_id TEXT NOT NULL,
            account_id TEXT NOT NULL,
            amount INTEGER NOT NULL,
            FOREIGN KEY(journal_id) REFERENCES JournalEntries(id),
            FOREIGN KEY(account_id) REFERENCES Accounts(id)
        );
    )");
}

auto Repository::add_account(const Account &account) -> bool {
  std::string sql = std::format(
      "INSERT INTO Accounts (id, name, type) VALUES ('{}', '{}', {});",
      account.id, account.name, static_cast<int>(account.type));
  return impl_->execute(sql);
}

auto Repository::get_accounts() -> std::vector<Account> {
  std::vector<Account> results;
  if (impl_->db == nullptr) {
    return results;
  }
  // Calculate balance by summing LedgerLines for each account
  const char *sql = R"(
        SELECT a.id, a.name, a.type, COALESCE(SUM(l.amount), 0) as balance
        FROM Accounts a
        LEFT JOIN LedgerLines l ON a.id = l.account_id
        GROUP BY a.id, a.name, a.type;
    )";
  sqlite3_stmt *stmt = nullptr;
  if (sqlite3_prepare_v2(impl_->db, sql, -1, &stmt, nullptr) == SQLITE_OK) {
    while (sqlite3_step(stmt) == SQLITE_ROW) {
      results.push_back(
          {.id = reinterpret_cast<const char *>(sqlite3_column_text(stmt, 0)),
           .name = reinterpret_cast<const char *>(sqlite3_column_text(stmt, 1)),
           .type = static_cast<AccountType>(sqlite3_column_int(stmt, 2)),
           .balance = Money(sqlite3_column_int64(stmt, 3))});
    }
  }
  sqlite3_finalize(stmt);
  return results;
}

auto Repository::get_account_by_id(const std::string &account_id)
    -> std::optional<Account> {
  const char *sql = "SELECT id, name, type FROM Accounts WHERE id = ?;";
  sqlite3_stmt *stmt = nullptr;
  std::optional<Account> result;
  if (impl_->db == nullptr) {
    return result;
  }
  if (sqlite3_prepare_v2(impl_->db, sql, -1, &stmt, nullptr) == SQLITE_OK) {
    sqlite3_bind_text(stmt, 1, account_id.c_str(), -1, SQLITE_STATIC);
    if (sqlite3_step(stmt) == SQLITE_ROW) {
      result = {
          .id = reinterpret_cast<const char *>(sqlite3_column_text(stmt, 0)),
          .name = reinterpret_cast<const char *>(sqlite3_column_text(stmt, 1)),
          .type = static_cast<AccountType>(sqlite3_column_int(stmt, 2))};
    }
  }
  sqlite3_finalize(stmt);
  return result;
}

auto Repository::post_journal_entry(const JournalEntry &entry) -> bool {
  if (!entry.is_balanced()) {
    return false; // Core validation before DB hit
  }
  if (impl_->db == nullptr) {
    return false;
  }

  if (sqlite3_exec(impl_->db, "BEGIN TRANSACTION;", nullptr, nullptr,
                   nullptr) != SQLITE_OK) {
    return false;
  }

  bool success = true;
  std::string entry_sql = std::format("INSERT INTO JournalEntries (id, date, "
                                      "memo) VALUES ('{}', '{}', '{}');",
                                      entry.id, entry.date, entry.memo);
  if (!impl_->execute(entry_sql)) {
    success = false;
  } else {
    for (const auto &line : entry.lines) {
      std::string line_sql =
          std::format("INSERT INTO LedgerLines (journal_id, account_id, "
                      "amount) VALUES ('{}', '{}', {});",
                      entry.id, line.account_id, line.amount.cents());
      if (!impl_->execute(line_sql)) {
        success = false;
        break;
      }
    }
  }

  if (success) {
    if (sqlite3_exec(impl_->db, "COMMIT;", nullptr, nullptr, nullptr) !=
        SQLITE_OK) {
      sqlite3_exec(impl_->db, "ROLLBACK;", nullptr, nullptr, nullptr);
      return false;
    }
    return true;
  }

  sqlite3_exec(impl_->db, "ROLLBACK;", nullptr, nullptr, nullptr);
  return false;
}

auto Repository::get_journal_entries() -> std::vector<JournalEntry> {
  std::vector<JournalEntry> results;
  if (impl_->db == nullptr) {
    return results;
  }
  const char *sql =
      "SELECT id, date, memo FROM JournalEntries ORDER BY date DESC;";
  sqlite3_stmt *stmt = nullptr;

  if (sqlite3_prepare_v2(impl_->db, sql, -1, &stmt, nullptr) == SQLITE_OK) {
    while (sqlite3_step(stmt) == SQLITE_ROW) {
      JournalEntry entry;
      entry.id = reinterpret_cast<const char *>(sqlite3_column_text(stmt, 0));
      entry.date = reinterpret_cast<const char *>(sqlite3_column_text(stmt, 1));
      const char *memo =
          reinterpret_cast<const char *>(sqlite3_column_text(stmt, 2));
      entry.memo = (memo != nullptr) ? memo : "";

      // Fetch lines for this entry
      const char *line_sql =
          "SELECT account_id, amount FROM LedgerLines WHERE journal_id = ?;";
      sqlite3_stmt *line_stmt = nullptr;
      if (sqlite3_prepare_v2(impl_->db, line_sql, -1, &line_stmt, nullptr) ==
          SQLITE_OK) {
        sqlite3_bind_text(line_stmt, 1, entry.id.c_str(), -1, SQLITE_STATIC);
        while (sqlite3_step(line_stmt) == SQLITE_ROW) {
          entry.lines.push_back(
              {.account_id = reinterpret_cast<const char *>(
                   sqlite3_column_text(line_stmt, 0)),
               .amount = Money(sqlite3_column_int64(line_stmt, 1))});
        }
        sqlite3_finalize(line_stmt);
      }
      results.push_back(std::move(entry));
    }
    sqlite3_finalize(stmt);
  }
  return results;
}

} // namespace openbooks::core
