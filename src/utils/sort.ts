export type SortDirection = "ascending" | "descending";

const romanDigits: Record<string, number> = { I: 1, V: 5, X: 10 };

function romanToNumber(roman: string) {
    const digits = [...roman].map((digit) => romanDigits[digit] ?? 0);
    let total = 0;
    for (const [index, digit] of digits.entries()) {
        // A smaller digit before a larger one is subtracted: IV is 4.
        total += digit < (digits[index + 1] ?? 0) ? -digit : digit;
    }
    return total;
}

/**
 * Number to sort a table cell by: a plain number such as a year, or a UIAA
 * grade in Roman or Arabic numerals, where "-" and "+" are a third of a grade
 * down and up ("VI-" < "VI" < "VI+" < "VII-"). Only the first grade of a range
 * counts. Returns undefined for text that starts with neither.
 */
export function sortValue(text: string) {
    const match = /^(?:(?<roman>[IVX]+)|(?<number>\d+))(?<sign>[+\-−–])?(?![\p{L}\p{N}])/u.exec(
        text.trim(),
    );
    if (!match?.groups) {
        return;
    }
    const { roman, number, sign } = match.groups;
    const value = roman ? romanToNumber(roman) : Number(number);
    if (!sign) {
        return value;
    }
    return sign === "+" ? value + 1 / 3 : value - 1 / 3;
}

/**
 * Sorted copy of `items` by the `sortValue` of their text. Equal items keep
 * their order, and items without a value go last in both directions.
 */
export function sortByValue<T>(
    items: readonly T[],
    getText: (item: T) => string,
    direction: SortDirection,
) {
    const factor = direction === "ascending" ? 1 : -1;
    return items
        .map((item) => ({ item, value: sortValue(getText(item)) }))
        .toSorted((a, b) => {
            if (a.value === undefined || b.value === undefined) {
                return Number(a.value === undefined) - Number(b.value === undefined);
            }
            return factor * (a.value - b.value);
        })
        .map(({ item }) => item);
}
