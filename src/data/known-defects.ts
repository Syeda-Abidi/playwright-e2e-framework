import { type UserKey } from './users';

/** The checks that tests/e2e/user-types.spec.ts runs for every user type. */
export type CheckId =
  | 'loginSpeed'
  | 'images'
  | 'catalog'
  | 'sorting'
  | 'sortingSpeed'
  | 'addToCart'
  | 'removeFromCart'
  | 'checkout';

/**
 * Confirmed findings, one entry per user and check, with a short reason.
 *
 * A check listed here is marked as an expected failure (test.fail): the suite stays green
 * while the bug exists and turns red when the bug is fixed, which is the signal to delete the entry.
 *
 * How to fill this in: run the suite, open the report, and for each failing check make sure it is a real
 * app behaviour (the standard_user control passes the same check). Then add it here.
 *
 * Example:
 *   problem_user: { images: 'every product shows the same placeholder image' },
 */
export const KNOWN_DEFECTS: Partial<Record<UserKey, Partial<Record<CheckId, string>>>> = {
  problem: {
    images: 'all six products show the same placeholder image (sl-404.jpg)',
    sorting: 'the list is not re-sorted and stays in its default order',
    addToCart: 'only 3 of 6 products can be added to the cart',
    removeFromCart: 'one product stays in the cart after clicking every Remove button',
    checkout: 'the last name is typed into the first-name field, the last-name field stays empty and checkout cannot continue',
  },
  performanceGlitch: {
    loginSpeed: 'products appear about 5.2 s after login (a normal user needs under 1 s)',
    sortingSpeed: 'sorting takes several seconds (a normal user sorts instantly)',
  },
  error: {
    sorting: 'an alert "Sorting is broken!" appears and the list is not sorted',
    addToCart: 'only 3 of 6 products can be added to the cart',
    removeFromCart: 'one product stays in the cart after clicking every Remove button',
    checkout: 'the last-name field stays empty after typing and the order confirmation does not appear',
  },
  visual: {
    catalog: 'all six prices are wrong (e.g. Backpack 78.15 instead of 29.99) and change on every page load',
    sorting: 'the displayed prices are not in ascending order after sorting (probably a result of the wrong prices)',
  },
};
