/**
 * The local text of a search field kept in the address (Traceability, D67-2; the Memory list,
 * task-109): it types locally, so no keystroke is lost while the address follows, and takes the
 * address again when that changes otherwise (back, a link).
 */
import { useState } from 'react';

/** The field's text and its setter, for the address's value `address`. */
export function useAddressText(address: string | undefined): [string, (text: string) => void] {
  const [text, setText] = useState(address ?? '');
  const [seen, setSeen] = useState(address);
  // State adjusted while rendering, not in an effect.
  if (seen !== address) {
    setSeen(address);
    setText(address ?? '');
  }
  return [text, setText];
}
