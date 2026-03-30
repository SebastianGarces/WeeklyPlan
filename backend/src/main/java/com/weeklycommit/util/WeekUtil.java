package com.weeklycommit.util;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.format.TextStyle;
import java.time.temporal.TemporalAdjusters;
import java.util.Locale;

/**
 * Utility methods for Monday-Friday business week calculations.
 * <p>
 * Port of the TypeScript week utilities from {@code frontend/src/lib/week.ts}.
 * All week boundaries are Monday (start) to Friday (end).
 * Date strings use YYYY-MM-DD format.
 */
public final class WeekUtil {

    private static final DateTimeFormatter ISO_DATE = DateTimeFormatter.ISO_LOCAL_DATE;

    /** Use US Eastern so "today" on a UTC server matches most users' actual day. */
    private static final ZoneId APP_ZONE = ZoneId.of("America/New_York");

    private WeekUtil() {
        // Static utility class — prevent instantiation
    }

    /**
     * Returns the Monday of the week containing the given date.
     * <p>
     * Saturday and Sunday snap to the preceding Monday (same business week).
     *
     * @param date any date
     * @return the Monday of that date's week
     */
    public static LocalDate getWeekStartDate(LocalDate date) {
        DayOfWeek day = date.getDayOfWeek();
        if (day == DayOfWeek.SUNDAY) {
            return date.minusDays(6);
        }
        return date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
    }

    /**
     * Returns the Friday of the week containing the given date.
     *
     * @param date any date
     * @return the Friday of that date's week
     */
    public static LocalDate getWeekEndDate(LocalDate date) {
        LocalDate monday = getWeekStartDate(date);
        return monday.plusDays(4);
    }

    /**
     * Returns the Monday of the current week.
     *
     * @return current week's Monday
     */
    public static LocalDate getCurrentWeekStart() {
        return getWeekStartDate(LocalDate.now(APP_ZONE));
    }

    /**
     * Formats a week range from a Monday date into a human-readable string.
     * <p>
     * Same month:  "March 16 – 20, 2026" <br>
     * Cross month: "March 30 – April 3, 2026" <br>
     * Cross year:  "December 29 – January 2, 2026"
     *
     * @param weekStart the Monday that starts the week
     * @return formatted week range string
     */
    public static String formatWeekRange(LocalDate weekStart) {
        LocalDate friday = weekStart.plusDays(4);

        String monMonth = weekStart.getMonth().getDisplayName(TextStyle.FULL, Locale.ENGLISH);
        int monDay = weekStart.getDayOfMonth();
        String friMonth = friday.getMonth().getDisplayName(TextStyle.FULL, Locale.ENGLISH);
        int friDay = friday.getDayOfMonth();
        int friYear = friday.getYear();

        if (weekStart.getMonth() == friday.getMonth()) {
            // Same month: "March 16 – 20, 2026"
            return String.format("%s %d \u2013 %d, %d", monMonth, monDay, friDay, friYear);
        }

        // Cross month (possibly cross year): "March 30 – April 3, 2026"
        return String.format("%s %d \u2013 %s %d, %d", monMonth, monDay, friMonth, friDay, friYear);
    }

    /**
     * Returns true if the given weekStart matches the current week's Monday.
     *
     * @param weekStart a Monday date to check
     * @return true if it is the current week
     */
    public static boolean isCurrentWeek(LocalDate weekStart) {
        return weekStart.equals(getCurrentWeekStart());
    }

    /**
     * Returns the Monday of the previous week (7 days back).
     *
     * @param weekStart the current week's Monday
     * @return the previous week's Monday
     */
    public static LocalDate getPreviousWeekStart(LocalDate weekStart) {
        return weekStart.minusDays(7);
    }

    /**
     * Returns the Monday of the next week (7 days forward).
     *
     * @param weekStart the current week's Monday
     * @return the next week's Monday
     */
    public static LocalDate getNextWeekStart(LocalDate weekStart) {
        return weekStart.plusDays(7);
    }

    /**
     * Validates that a date string is in YYYY-MM-DD format and falls on a Monday.
     *
     * @param dateStr the date string to validate (may be null)
     * @return true if the string is a valid YYYY-MM-DD date that is a Monday
     */
    public static boolean isValidWeekStart(String dateStr) {
        if (dateStr == null || dateStr.isEmpty()) {
            return false;
        }
        // Quick regex check for YYYY-MM-DD shape
        if (!dateStr.matches("^\\d{4}-\\d{2}-\\d{2}$")) {
            return false;
        }
        try {
            LocalDate date = LocalDate.parse(dateStr, ISO_DATE);
            return date.getDayOfWeek() == DayOfWeek.MONDAY;
        } catch (DateTimeParseException e) {
            return false;
        }
    }
}
