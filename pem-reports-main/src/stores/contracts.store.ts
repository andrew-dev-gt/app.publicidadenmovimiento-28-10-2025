import { create } from "zustand";
import { persist } from "zustand/middleware";

type Contract = { name: string; startDate: Date; endDate: Date };

interface ContractState {
  contract: Contract | null;
  setContract: (contract: Contract) => void;
  clearContract: () => void;
}

// To store the user data who will be updated
export const useContractStore = create<ContractState>()(
  persist(
    (set) => ({
      contract: null,
      setContract: (contract) => set({ contract }),
      clearContract: () => set({ contract: null }),
    }),
    {
      name: "contract-store", // unique name
      partialize: (state) => ({
        contract: state.contract,
      }),
    }
  )
);
