package com.weeklycommit.util;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

import java.time.DayOfWeek;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

class WeekUtilTest {

    // ── getWeekStartDate ─────────────────────────────────────────────────

    @Test
    void getWeekStartDate_onWednesday_returnsPrecedingMonday() {
        // Wednesday 2026-03-18 → Monday 2026-03-16
        LocalDate wednesday = LocalDate.of(2026, 3, 18);
        LocalDate result = WeekUtil.getWeekStartDate(wednesday);
        assertThat(result).isEqualTo(LocalDate.of(2026, 3, 16));
    }

    @Test
    void getWeekStartDate_onSaturday_returnsSameWeekMonday() {
        // Saturday 2026-03-21 → Monday 2026-03-16
        LocalDate saturday = LocalDate.of(2026, 3, 21);
        LocalDate result = WeekUtil.getWeekStartDate(saturday);
        assertThat(result).isEqualTo(LocalDate.of(2026, 3, 16));
    }

    @Test
    void getWeekStartDate_onSunday_returnsPrecedingMonday() {
        // Sunday 2026-03-22 → Monday 2026-03-16
        LocalDate sunday = LocalDate.of(2026, 3, 22);
        LocalDate result = WeekUtil.getWeekStartDate(sunday);
        assertThat(result).isEqualTo(LocalDate.of(2026, 3, 16));
    }

    @Test
    void getWeekStartDate_onMonday_returnsSameDay() {
        LocalDate monday = LocalDate.of(2026, 3, 16);
        LocalDate result = WeekUtil.getWeekStartDate(monday);
        assertThat(result).isEqualTo(LocalDate.of(2026, 3, 16));
    }

    @Test
    void getWeekStartDate_onFriday_returnsSameWeekMonday() {
        LocalDate friday = LocalDate.of(2026, 3, 20);
        LocalDate result = WeekUtil.getWeekStartDate(friday);
        assertThat(result).isEqualTo(LocalDate.of(2026, 3, 16));
    }

    @Test
    void getWeekStartDate_resultIsAlwaysMonday() {
        LocalDate date = LocalDate.of(2026, 6, 10); // a Wednesday
        LocalDate result = WeekUtil.getWeekStartDate(date);
        assertThat(result.getDayOfWeek()).isEqualTo(DayOfWeek.MONDAY);
    }

    // ── getWeekEndDate ───────────────────────────────────────────────────

    @Test
    void getWeekEndDate_onWednesday_returnsFriday() {
        // Wednesday 2026-03-18 → Friday 2026-03-20
        LocalDate wednesday = LocalDate.of(2026, 3, 18);
        LocalDate result = WeekUtil.getWeekEndDate(wednesday);
        assertThat(result).isEqualTo(LocalDate.of(2026, 3, 20));
    }

    @Test
    void getWeekEndDate_onMonday_returnsFridaySameWeek() {
        LocalDate monday = LocalDate.of(2026, 3, 16);
        LocalDate result = WeekUtil.getWeekEndDate(monday);
        assertThat(result).isEqualTo(LocalDate.of(2026, 3, 20));
    }

    @Test
    void getWeekEndDate_onSaturday_returnsFridayOfSameWeek() {
        // Saturday 2026-03-21 → Friday 2026-03-20
        LocalDate saturday = LocalDate.of(2026, 3, 21);
        LocalDate result = WeekUtil.getWeekEndDate(saturday);
        assertThat(result).isEqualTo(LocalDate.of(2026, 3, 20));
    }

    @Test
    void getWeekEndDate_resultIsAlwaysFriday() {
        LocalDate date = LocalDate.of(2026, 7, 15); // a Wednesday
        LocalDate result = WeekUtil.getWeekEndDate(date);
        assertThat(result.getDayOfWeek()).isEqualTo(DayOfWeek.FRIDAY);
    }

    // ── getCurrentWeekStart ──────────────────────────────────────────────

    @Test
    void getCurrentWeekStart_returnsAMonday() {
        LocalDate result = WeekUtil.getCurrentWeekStart();
        assertThat(result.getDayOfWeek()).isEqualTo(DayOfWeek.MONDAY);
    }

    @Test
    void getCurrentWeekStart_isWithinCurrentWeek() {
        LocalDate today = LocalDate.now();
        LocalDate result = WeekUtil.getCurrentWeekStart();
        // Monday should be <= today and at most 6 days in the past
        assertThat(result).isBeforeOrEqualTo(today);
        assertThat(result).isAfterOrEqualTo(today.minusDays(6));
    }

    // ── formatWeekRange ──────────────────────────────────────────────────

    @Test
    void formatWeekRange_sameMonth() {
        // Monday 2026-03-16 to Friday 2026-03-20
        LocalDate weekStart = LocalDate.of(2026, 3, 16);
        String result = WeekUtil.formatWeekRange(weekStart);
        assertThat(result).isEqualTo("March 16 \u2013 20, 2026");
    }

    @Test
    void formatWeekRange_crossMonth() {
        // Monday 2026-03-30 to Friday 2026-04-03
        LocalDate weekStart = LocalDate.of(2026, 3, 30);
        String result = WeekUtil.formatWeekRange(weekStart);
        assertThat(result).isEqualTo("March 30 \u2013 April 3, 2026");
    }

    @Test
    void formatWeekRange_crossYear() {
        // Monday 2025-12-29 to Friday 2026-01-02
        LocalDate weekStart = LocalDate.of(2025, 12, 29);
        String result = WeekUtil.formatWeekRange(weekStart);
        assertThat(result).isEqualTo("December 29 \u2013 January 2, 2026");
    }

    // ── isCurrentWeek ────────────────────────────────────────────────────

    @Test
    void isCurrentWeek_trueForCurrentMonday() {
        LocalDate currentMonday = WeekUtil.getCurrentWeekStart();
        assertThat(WeekUtil.isCurrentWeek(currentMonday)).isTrue();
    }

    @Test
    void isCurrentWeek_falseForPastWeek() {
        LocalDate pastMonday = LocalDate.of(2020, 1, 6);
        assertThat(WeekUtil.isCurrentWeek(pastMonday)).isFalse();
    }

    @Test
    void isCurrentWeek_falseForFutureWeek() {
        LocalDate futureMonday = LocalDate.of(2099, 1, 5);
        assertThat(WeekUtil.isCurrentWeek(futureMonday)).isFalse();
    }

    // ── getPreviousWeekStart ─────────────────────────────────────────────

    @Test
    void getPreviousWeekStart_subtractsSeven() {
        LocalDate weekStart = LocalDate.of(2026, 3, 16);
        LocalDate result = WeekUtil.getPreviousWeekStart(weekStart);
        assertThat(result).isEqualTo(LocalDate.of(2026, 3, 9));
    }

    @Test
    void getPreviousWeekStart_crossesMonthBoundary() {
        LocalDate weekStart = LocalDate.of(2026, 3, 2);
        LocalDate result = WeekUtil.getPreviousWeekStart(weekStart);
        assertThat(result).isEqualTo(LocalDate.of(2026, 2, 23));
    }

    @Test
    void getPreviousWeekStart_resultIsAlwaysMonday() {
        LocalDate monday = LocalDate.of(2026, 5, 11);
        LocalDate result = WeekUtil.getPreviousWeekStart(monday);
        assertThat(result.getDayOfWeek()).isEqualTo(DayOfWeek.MONDAY);
    }

    // ── getNextWeekStart ─────────────────────────────────────────────────

    @Test
    void getNextWeekStart_addsSeven() {
        LocalDate weekStart = LocalDate.of(2026, 3, 16);
        LocalDate result = WeekUtil.getNextWeekStart(weekStart);
        assertThat(result).isEqualTo(LocalDate.of(2026, 3, 23));
    }

    @Test
    void getNextWeekStart_crossesMonthBoundary() {
        LocalDate weekStart = LocalDate.of(2026, 3, 30);
        LocalDate result = WeekUtil.getNextWeekStart(weekStart);
        assertThat(result).isEqualTo(LocalDate.of(2026, 4, 6));
    }

    @Test
    void getNextWeekStart_resultIsAlwaysMonday() {
        LocalDate monday = LocalDate.of(2026, 5, 11);
        LocalDate result = WeekUtil.getNextWeekStart(monday);
        assertThat(result.getDayOfWeek()).isEqualTo(DayOfWeek.MONDAY);
    }

    // ── isValidWeekStart ─────────────────────────────────────────────────

    @Test
    void isValidWeekStart_validMonday() {
        assertThat(WeekUtil.isValidWeekStart("2026-03-16")).isTrue();
    }

    @Test
    void isValidWeekStart_validMondayDifferentWeek() {
        assertThat(WeekUtil.isValidWeekStart("2026-03-23")).isTrue();
    }

    @Test
    void isValidWeekStart_notAMonday() {
        // 2026-03-18 is a Wednesday
        assertThat(WeekUtil.isValidWeekStart("2026-03-18")).isFalse();
    }

    @Test
    void isValidWeekStart_invalidDateFormat() {
        assertThat(WeekUtil.isValidWeekStart("03-16-2026")).isFalse();
    }

    @Test
    void isValidWeekStart_emptyString() {
        assertThat(WeekUtil.isValidWeekStart("")).isFalse();
    }

    @Test
    void isValidWeekStart_null() {
        assertThat(WeekUtil.isValidWeekStart(null)).isFalse();
    }

    @Test
    void isValidWeekStart_invalidDate() {
        // 2026-02-30 does not exist
        assertThat(WeekUtil.isValidWeekStart("2026-02-30")).isFalse();
    }

    @Test
    void isValidWeekStart_gibberishString() {
        assertThat(WeekUtil.isValidWeekStart("not-a-date")).isFalse();
    }

    @ParameterizedTest
    @ValueSource(strings = {"2026-03-17", "2026-03-19", "2026-03-20", "2026-03-21", "2026-03-22"})
    void isValidWeekStart_nonMondayDaysAreFalse(String dateStr) {
        assertThat(WeekUtil.isValidWeekStart(dateStr)).isFalse();
    }

    // ── roundtrip: next + previous ───────────────────────────────────────

    @Test
    void getNextThenPrevious_returnsOriginal() {
        LocalDate original = LocalDate.of(2026, 3, 16);
        LocalDate result = WeekUtil.getPreviousWeekStart(WeekUtil.getNextWeekStart(original));
        assertThat(result).isEqualTo(original);
    }

    @Test
    void getPreviousThenNext_returnsOriginal() {
        LocalDate original = LocalDate.of(2026, 3, 16);
        LocalDate result = WeekUtil.getNextWeekStart(WeekUtil.getPreviousWeekStart(original));
        assertThat(result).isEqualTo(original);
    }
}
