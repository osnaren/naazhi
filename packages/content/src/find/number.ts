import type { RootNumber } from '@naazhi/core';
import { NUMBERS } from '../generated/numbers';
import type { NumberContent } from '../types';

export const getNumber = (n: RootNumber): NumberContent => NUMBERS[n - 1]!;
