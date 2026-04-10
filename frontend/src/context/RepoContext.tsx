// src/context/RepoContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { AnalysisResult, loadCurrentRepo, getAnalysis } from "@/lib/api";

interface RepoContextType {
  analysisData: AnalysisResult | null;
  repoId: string | null;
  repoUrl: string | null;
  isLoading: boolean;
  setAnalysis: (data: AnalysisResult, repoId: string, repoUrl: string) => void;
  clearAnalysis: () => void;
}

const RepoContext = createContext<RepoContextType>({
  analysisData: null,
  repoId: null,
  repoUrl: null,
  isLoading: false,
  setAnalysis: () => {},
  clearAnalysis: () => {},
});

export function RepoProvider({ children }: { children: ReactNode }) {
  const [analysisData, setAnalysisData] = useState<AnalysisResult | null>(null);
  const [repoId, setRepoId]     = useState<string | null>(null);
  const [repoUrl, setRepoUrl]   = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Restore from localStorage on mount
  useEffect(() => {
    const saved = loadCurrentRepo();
    if (saved?.repoId) {
      setIsLoading(true);
      getAnalysis(saved.repoId)
        .then((data) => {
          if (data.status === "completed") {
            setAnalysisData(data);
            setRepoId(saved.repoId);
            setRepoUrl(saved.repoUrl);
          }
        })
        .catch(() => {})
        .finally(() => setIsLoading(false));
    }
  }, []);

  const setAnalysis = (data: AnalysisResult, id: string, url: string) => {
    setAnalysisData(data);
    setRepoId(id);
    setRepoUrl(url);
  };

  const clearAnalysis = () => {
    setAnalysisData(null);
    setRepoId(null);
    setRepoUrl(null);
    localStorage.removeItem("agentops-current-repo");
  };

  return (
    <RepoContext.Provider value={{ analysisData, repoId, repoUrl, isLoading, setAnalysis, clearAnalysis }}>
      {children}
    </RepoContext.Provider>
  );
}

export const useRepo = () => useContext(RepoContext);
