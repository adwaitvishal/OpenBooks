#include "core/AccountingEngine.hpp"
#include "core/Repository.hpp"
#include "core/Seeder.hpp"
#include <algorithm>
#include <cmath>
#include <ftxui/component/component.hpp>
#include <ftxui/component/screen_interactive.hpp>
#include <ftxui/dom/canvas.hpp>
#include <ftxui/dom/elements.hpp>
#include <ftxui/screen/screen.hpp>
#include <iomanip>
#include <iostream>
#include <map>
#include <numbers>
#include <ranges>
#include <string>
#include <vector>

using namespace ftxui;
using namespace openbooks::core;

// Cyberpunk-Minimalist Theme Colors
const Color kBgSlate = Color::RGB(15, 23, 42);
const Color kEmerald = Color::RGB(52, 211, 153);
const Color kNeonBlue = Color::RGB(56, 189, 248);
const Color kCrimson = Color::RGB(244, 63, 94);

class DashboardApp {
public:
  explicit DashboardApp(AccountingEngine &engine) : engine_(engine) {}

  auto Run() -> void {
    auto screen = ScreenInteractive::TerminalOutput();

    bool show_modal = false;
    int selected_entry = 0;
    std::vector<std::string> entry_types = {"Bill",    "Expense",
                                            "Invoice", "Supplier Credit",
                                            "Check",   "Journal Entry"};

    // --- SideBar Components ---
    auto new_btn = Button(
        " + New ", [&]() -> void { show_modal = true; },
        ButtonOption::Animated(kEmerald, kBgSlate, kEmerald, kBgSlate));

    // --- Layouts ---
    auto sidebar = Renderer([&]() -> Element {
      return vbox({text(" OPENBOOKS ") | bold | color(kNeonBlue) | center,
                   text(" v1.0.0 ") | dim | center, separator(),
                   new_btn->Render() | center, filler(),
                   text("  Dashboard ") | color(kNeonBlue), text("  Accounts "),
                   text("  Transactions "), text("  Reports "), filler(),
                   text("  Settings ")}) |
             size(WIDTH, EQUAL, 20) | bgcolor(kBgSlate) |
             border; // NOLINT(readability-magic-numbers)
    });

    auto main_dashboard = Renderer([&]() -> Element {
      return hbox({
                 RenderProfitLossCard() | flex,
                 RenderExpensesDonut() | flex,
                 RenderSalesGraph() | flex,
             }) |
             flex;
    });

    auto status_bar = Renderer([&]() -> Element {
      return hbox({text(" F1 Help ") | bgcolor(Color::GrayDark),
                   text(" F2 Search ") | bgcolor(Color::GrayDark),
                   text(" F3 Account ") | bgcolor(Color::GrayDark), filler(),
                   text(" Connected: SQLite ") | color(kEmerald)}) |
             bgcolor(Color::Black);
    });

    auto modal_menu = Menu(&entry_types, &selected_entry);
    auto modal_renderer = Renderer(modal_menu, [&]() -> Element {
      return vbox({text(" Create New ") | bold | center | color(kEmerald),
                   separator(), modal_menu->Render(), separator(),
                   text(" ESC to cancel ") | dim | center}) |
             border | bgcolor(kBgSlate) |
             size(WIDTH, EQUAL, 30); // NOLINT(readability-magic-numbers)
    });

    auto main_container = Container::Vertical({new_btn, modal_menu});

    auto combined_renderer = Renderer(main_container, [&]() -> Element {
      Element content = hbox({sidebar->Render(), main_dashboard->Render()});

      if (show_modal) {
        content = dbox({content, modal_renderer->Render() | center});
      }

      return vbox({content | flex, status_bar->Render()});
    });

    auto app_logic =
        CatchEvent(combined_renderer, [&](const Event &event) -> bool {
          if (event == Event::Character('q') || event == Event::Escape) {
            if (show_modal) {
              show_modal = false;
              return true;
            }
            screen.ExitLoopClosure()();
            return true;
          }
          return false;
        });

    screen.Loop(app_logic);
  }

private:
  AccountingEngine &engine_;

  auto RenderProfitLossCard() -> Element {
    auto report = engine_.generateProfitLoss();
    float income_ratio = 1.0F;
    float expense_ratio =
        (report.total_income.cents() > 0)
            ? static_cast<float>(report.total_expenses.cents()) /
                  static_cast<float>(report.total_income.cents())
            : 1.0F;

    return vbox(
               {text(" PROFIT & LOSS ") | bold | color(kNeonBlue),
                separator() | color(kNeonBlue),
                vbox({
                    hbox({text("Income  "),
                          gauge(income_ratio) | color(kEmerald),
                          text(" " + report.total_income.to_string())}),
                    hbox({text("Expenses"),
                          gauge(expense_ratio) | color(kCrimson),
                          text(" " + report.total_expenses.to_string())}),
                }) | flex,
                separator() | color(kNeonBlue),
                hbox({text("Net Profit: ") | bold,
                      text(report.net_profit.to_string()) |
                          color(report.net_profit.cents() >= 0 ? kEmerald
                                                               : kCrimson)})}) |
           border | bgcolor(kBgSlate);
  }

  auto RenderExpensesDonut() -> Element {
    auto breakdown = engine_.getExpenseBreakdown();
    Canvas expense_canvas(20, 20); // NOLINT(readability-magic-numbers)

    for (int i = 0; i < 360; i += 10) { // NOLINT(readability-magic-numbers)
      float radial_angle = static_cast<float>(i) * std::numbers::pi_v<float> /
                           180.0F; // NOLINT(readability-magic-numbers)
      int coord_x = static_cast<int>(
          10 + (7 * cos(radial_angle))); // NOLINT(readability-magic-numbers)
      int coord_y = static_cast<int>(
          10 + (7 * sin(radial_angle))); // NOLINT(readability-magic-numbers)
      expense_canvas.DrawPoint(coord_x, coord_y, true);
    }

    Elements legend;
    for (const auto &category :
         breakdown.categories |
             std::views::take(4)) { // NOLINT(readability-magic-numbers)
      legend.push_back(hbox(
          {text("• ") | color(kEmerald), text(category.name) | flex,
           text(std::format(
               "{:.0f}%", category.percentage *
                              100.0F))})); // NOLINT(readability-magic-numbers)
    }

    return vbox({text(" EXPENSES ") | bold | color(kNeonBlue),
                 separator() | color(kNeonBlue),
                 hbox({canvas(std::move(expense_canvas)) | color(kEmerald) |
                           size(WIDTH, LESS_THAN,
                                20), // NOLINT(readability-magic-numbers)
                       vbox(std::move(legend)) | flex | borderEmpty})}) |
           border | bgcolor(kBgSlate);
  }

  auto RenderSalesGraph() -> Element {
    auto trend = engine_.getSalesTrend();
    Canvas sales_canvas(40, 15); // NOLINT(readability-magic-numbers)

    if (trend.points.size() > 1) {
      int64_t max_amount = 1;
      for (const auto &point : trend.points) {
        max_amount = std::max(max_amount, point.amount.cents());
      }

      for (size_t i = 0; i < trend.points.size() - 1; ++i) {
        int start_x = static_cast<int>(
            i *
            (40 /
             (trend.points.empty()
                  ? 1
                  : trend.points.size()))); // NOLINT(readability-magic-numbers)
        int start_y =
            (15 - static_cast<int>(
                      static_cast<float>(trend.points[i].amount.cents()) /
                      static_cast<float>(max_amount) *
                      12.0F)); // NOLINT(readability-magic-numbers)
        int end_x = static_cast<int>(
            (i + 1) *
            (40 /
             (trend.points.empty()
                  ? 1
                  : trend.points.size()))); // NOLINT(readability-magic-numbers)
        int end_y =
            (15 - static_cast<int>(
                      static_cast<float>(trend.points[i + 1].amount.cents()) /
                      static_cast<float>(max_amount) *
                      12.0F)); // NOLINT(readability-magic-numbers)
        sales_canvas.DrawPointLine(start_x, start_y, end_x, end_y);
      }
    }

    return vbox(
               {text(" SALES TREND ") | bold | color(kNeonBlue),
                separator() | color(kNeonBlue),
                canvas(std::move(sales_canvas)) | color(kNeonBlue) | flex,
                hbox({text(trend.points.empty() ? ""
                                                : trend.points.front().label),
                      filler(),
                      text(trend.points.empty() ? ""
                                                : trend.points.back().label)}) |
                    dim}) |
           border | bgcolor(kBgSlate);
  }
};

auto main() -> int {
  Repository repo("openbooks.db");
  repo.initialize_schema();

  AccountingEngine engine(repo);

  if (repo.get_accounts().empty()) {
    Seeder seeder(repo);
    seeder.seed_all();
  }

  DashboardApp app(engine);
  app.Run();

  return 0;
}
