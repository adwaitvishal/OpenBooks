#include "core/Repository.hpp"
#include "core/Seeder.hpp"
#include <iostream>


auto main() -> int {
  std::cout << "Starting OpenBooks Data Seeder..." << '\n';

  openbooks::core::Repository repo("openbooks.db");
  repo.initialize_schema();

  openbooks::core::Seeder seeder(repo);
  seeder.seed_all();

  std::cout << "Successfully seeded accounts and balanced transactions."
            << '\n';
  return 0;
}
