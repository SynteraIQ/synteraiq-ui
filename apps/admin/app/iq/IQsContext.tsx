'use client';

import React, { createContext, useContext } from 'react';

interface IQsContextType {

}

const IQsContext = createContext<IQsContextType | undefined>(undefined);

interface IQsProviderProps {
  children: React.ReactNode;
}

export function IQsProvider({ children }: IQsProviderProps) {

  const value: IQsContextType = {

  };

  return (
    <IQsContext.Provider value={value}>
      {children}
    </IQsContext.Provider>
  );
}

export function useIQs() {
  const context = useContext(IQsContext);

  if (context === undefined) {
    throw new Error('useIQs must be used within a IQsProvider');
  }

  return context;
}