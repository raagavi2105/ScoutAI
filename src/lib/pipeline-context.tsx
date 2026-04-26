"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { PipelineResult } from "@/types";

type PipelineContextValue = {
  pipelineResult: PipelineResult | null;
  setPipelineResult: (result: PipelineResult | null) => void;
};

const PipelineContext = createContext<PipelineContextValue>({
  pipelineResult: null,
  setPipelineResult: () => {},
});

export function PipelineProvider({ children }: { children: ReactNode }) {
  const [pipelineResult, setPipelineResult] = useState<PipelineResult | null>(null);
  return (
    <PipelineContext.Provider value={{ pipelineResult, setPipelineResult }}>
      {children}
    </PipelineContext.Provider>
  );
}

export function usePipeline() {
  return useContext(PipelineContext);
}