import { createContext, useContext, useState, ReactNode } from "react";

interface FolderContextType {
  currentFolderId: string | undefined;
  setCurrentFolderId: (id: string | undefined) => void;
}

const CurrentFolderContext = createContext<FolderContextType | undefined>(undefined);

export const CurrentFolderProvider = ({ children }: { children: ReactNode }) => {
  const [currentFolderId, setCurrentFolderId] = useState<string | undefined>(undefined);

  // The currentFolderId will now be explicitly set by consuming components.

  return (
    <CurrentFolderContext.Provider value={{ currentFolderId, setCurrentFolderId }}>
      {children}
    </CurrentFolderContext.Provider>
  );
};

export const useCurrentFolder = () => {
  const context = useContext(CurrentFolderContext);
  if (context === undefined) {
    throw new Error("useCurrentFolder must be used within a CurrentFolderProvider");
  }
  return context;
};
