// Currency formatting utilities
export const TOKEN_SYMBOL = process.env.REACT_APP_TOKEN_SYMBOL || 'TEST';
export const TOKEN_NAME = process.env.REACT_APP_TOKEN_NAME || 'Test Token';

/**
 * Format amount with token symbol
 * @param amount The amount to format
 * @param decimals Number of decimal places
 * @returns Formatted string with token symbol
 */
export const formatTokenAmount = (amount: number, decimals: number = 2): string => {
  return `${amount.toFixed(decimals)} ${TOKEN_SYMBOL}`;
};

/**
 * Format amount with token name
 * @param amount The amount to format
 * @param decimals Number of decimal places
 * @returns Formatted string with token name
 */
export const formatTokenAmountWithName = (amount: number, decimals: number = 2): string => {
  return `${amount.toFixed(decimals)} ${TOKEN_NAME}`;
};