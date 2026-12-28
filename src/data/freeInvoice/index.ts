import type { Locale } from '../../i18n/locale';
import type { FreeInvoiceCopy } from './types';
import { fi } from './fi';
import { en } from './en';
import { ru } from './ru';
import { et } from './et';
import { uk } from './uk';

export const freeInvoice: Record<Locale, FreeInvoiceCopy> = { fi, en, ru, et, uk };
