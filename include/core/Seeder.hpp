#pragma once

#include "Repository.hpp"

namespace openbooks::core {

class Seeder {
public:
  explicit Seeder(Repository &repo);
  auto seed_all() -> void;

private:
  auto seed_accounts() -> void;
  auto seed_transactions() -> void;

  Repository &repo_;
};

} // namespace openbooks::core
