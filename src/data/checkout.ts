export interface CustomerInfo {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const VALID_CUSTOMER: CustomerInfo = {
  firstName: 'Erika',
  lastName: 'Mustermann',
  postalCode: '21680',
};

/** Data-driven negative cases for the checkout form. */
export const INVALID_CUSTOMERS: Array<{ name: string; data: CustomerInfo; error: string }> = [
  {
    name: 'missing first name',
    data: { ...VALID_CUSTOMER, firstName: '' },
    error: 'Error: First Name is required',
  },
  {
    name: 'missing last name',
    data: { ...VALID_CUSTOMER, lastName: '' },
    error: 'Error: Last Name is required',
  },
  {
    name: 'missing postal code',
    data: { ...VALID_CUSTOMER, postalCode: '' },
    error: 'Error: Postal Code is required',
  },
];
