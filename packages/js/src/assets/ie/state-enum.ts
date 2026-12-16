/**
 * Enumerate all Brazilian states by their Federal Tax Office (IBGE) code.
 *
 * Used by {@link IEValidation} to dispatch validation to the corresponding
 * state-specific rule implementation.
 */
export const StateEnum = {
    RO: 11,
    AC: 12,
    AM: 13,
    RR: 14,
    PA: 15,
    AP: 16,
    TO: 17,
    MA: 21,
    PI: 22,
    CE: 23,
    RN: 24,
    PB: 25,
    PE: 26,
    AL: 27,
    SE: 28,
    BA: 29,
    MG: 31,
    ES: 32,
    RJ: 33,
    SP: 35,
    PR: 41,
    SC: 42,
    RS: 43,
    MS: 50,
    MT: 51,
    GO: 52,
    DF: 53,
} as const;

export type StateCode = (typeof StateEnum)[keyof typeof StateEnum];

/** Two-letter UF abbreviation of a Brazilian state (e.g., `'SP'`). */
export type StateUf = keyof typeof StateEnum;

/**
 * A state as {@link IEValidation} accepts it: the IBGE code (`35`,
 * `StateEnum.SP`) or the UF abbreviation in any case (`'SP'`, `'sp'`).
 */
// `string & {}` keeps editor suggestions for the UF literals while still
// accepting lower-case or padded input at runtime.
export type StateInput = StateCode | StateUf | number | (string & {});

/**
 * Resolves a {@link StateInput} to its IBGE code.
 *
 * Strings are trimmed; a string of digits is read as the IBGE code, anything
 * else as a UF abbreviation in any case. Returns `NaN` for an unknown UF, which
 * no rule is registered under.
 *
 * @internal
 */
export function toStateCode(state: StateInput): number {
    if (typeof state === 'number') {
        return state;
    }

    const value = state.trim();

    if (/^[0-9]+$/.test(value)) {
        return Number(value);
    }

    const uf = value.toUpperCase();

    return Object.hasOwn(StateEnum, uf) ? StateEnum[uf as StateUf] : Number.NaN;
}
