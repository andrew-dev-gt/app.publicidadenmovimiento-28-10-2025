import { EditableCustomer } from "@/types/types";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CustomerState {
  customer: EditableCustomer | null;
  setCustomer: (user: EditableCustomer) => void;
  clearCustomer: () => void;
}

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set) => ({
      customer: null,
      setCustomer: (customer) => set({ customer }),
      clearCustomer: () => set({ customer: null }),
    }),
    {
      name: "customer-store", // unique name
      partialize: (state) => ({
        customer: state.customer,
      }),
    }
  )
);
