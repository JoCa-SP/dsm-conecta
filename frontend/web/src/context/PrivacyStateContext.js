import { createContext, useContext } from 'react';

export const PrivacyContext = createContext();

export function usePrivacy() {
  return useContext(PrivacyContext);
}
