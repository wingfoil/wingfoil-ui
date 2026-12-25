/**
 * A fixture text typed as the API's `SafeToolMessage` (task-127): tests build bodies by hand, so
 * they state that the text stands for what the sanitiser produced. Test code only.
 */
import type { SafeToolMessage } from '../../contracts/src/index.js';

export const safe = (text: string): SafeToolMessage => text as SafeToolMessage;
