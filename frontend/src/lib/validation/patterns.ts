/**
 * Common validation regex patterns used throughout the application
 */

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const VAT_PATTERN = /^[A-Z]{2}[A-Z0-9]{5,28}$|^\d{11}$/i;
export const CF_PATTERN = /^[A-Z0-9]{11,16}$/i;
export const CAP_PATTERN = /^\d{5}$/;
export const PROVINCE_PATTERN = /^[A-Z]{2}$/i;
export const RECIPIENT_PATTERN = /^[A-Z0-9]{6,7}$/i;
export const NAME_PATTERN = /^[A-Za-zÀ-ÖØ-öø-ÿ'\-\s]{2,80}$/;
export const COMPANY_PATTERN = /^[\p{L}0-9&.,'\-/()\s]{2,120}$/u;
export const ADDRESS_PATTERN = /^.{5,120}$/;
export const PHONE_PATTERN = /^[+\d\s\-().]{6,20}$/;
export const PIVA_PATTERN = /^\d{11}$/;
