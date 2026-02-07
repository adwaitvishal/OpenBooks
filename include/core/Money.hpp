#pragma once

#include <cstdint>
#include <string>
#include <format>

namespace openbooks::core {

class Money {
public:
    explicit Money(int64_t cents = 0) : cents_(cents) {}

    // Forbid floating point construction and assignment
    Money(double) = delete;
    Money(float) = delete;
    Money& operator=(double) = delete;
    Money& operator=(float) = delete;

    static Money from_decimal(double amount) {
        return Money(static_cast<int64_t>(amount * 100.0 + 0.5));
    }

    int64_t cents() const { return cents_; }

    Money operator+(const Money& other) const { return Money(cents_ + other.cents_); }
    Money operator-(const Money& other) const { return Money(cents_ - other.cents_); }
    Money& operator+=(const Money& other) { cents_ += other.cents_; return *this; }
    Money& operator-=(const Money& other) { cents_ -= other.cents_; return *this; }

    bool operator==(const Money& other) const { return cents_ == other.cents_; }
    bool operator!=(const Money& other) const { return cents_ != other.cents_; }

    std::string to_string() const {
        int64_t whole = cents_ / 100;
        int64_t fraction = std::abs(cents_ % 100);
        return std::format("{}.{:02}", whole, fraction);
    }

private:
    int64_t cents_;
};

} // namespace openbooks::core
