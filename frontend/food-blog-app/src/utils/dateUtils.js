
// Convert a Date object into YYYY-MM-DD using local date
export const formatDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

// Parse YYYY-MM-DD safely as a local date
export const parseDate = (dateString) => {
    const [year, month, day] = dateString.split("-").map(Number);

    return new Date(year, month - 1, day);
};

// Get today's date as YYYY-MM-DD
export const getTodayDate = () => {
    return formatDateKey(new Date());
};

// Get Monday of the selected week
export const getWeekStart = (date = new Date()) => {
    const selectedDate = new Date(date);

    selectedDate.setHours(0, 0, 0, 0);

    const day = selectedDate.getDay();
    const difference = (day + 6) % 7;

    selectedDate.setDate(selectedDate.getDate() - difference);

    return formatDateKey(selectedDate);
};

// Add or subtract days from a date
export const addDays = (dateString, amount) => {
    const date = parseDate(dateString);

    date.setDate(date.getDate() + amount);

    return formatDateKey(date);
};

// Get all seven dates of a week (Monday to Sunday)
export const getWeekDates = (weekStart) => {
    return Array.from({ length: 7 }, (_, index) => {
        return addDays(weekStart, index);
    });
};

// Format date for calendar display
export const formatDateLabel = (
    dateString,
    options = {
        weekday: "short",
        month: "short",
        day: "numeric"
    }
) => {
    return new Intl.DateTimeFormat("en-IN", options)
        .format(parseDate(dateString));
};

// Format selected week's date range
export const formatWeekRange = (weekStart) => {
    const dates = getWeekDates(weekStart);

    const start = parseDate(dates[0]);
    const end = parseDate(dates[6]);

    const startLabel = new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short"
    }).format(start);

    const endLabel = new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    }).format(end);

    return `${startLabel} – ${endLabel}`;
};

// Check whether two date strings represent the same day
export const isSameDate = (dateA, dateB) => {
    return dateA === dateB;
};
