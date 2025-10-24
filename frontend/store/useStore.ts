import { create } from 'zustand';
import axios from 'axios';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.backendUrl || process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:8001';

interface Customer {
  _id?: string;
  fullName: string;
  fsName?: string;
  cifId?: string;
  accountNumber: string;
  aadharNumber?: string;
  mobile?: string;
  bankId: string;
  createdAt?: string;
  updatedAt?: string;
}

interface Bank {
  _id?: string;
  name: string;
  code: string;
  branch: string;
  branchCode: string;
  bcName: string;
  bcCode?: string;
  ifscCode: string;
  accountNumberLength: number;
  cifIdLength?: number;
  logoUrl?: string;
  additionalInfo?: any;
}

interface StoreState {
  customers: Customer[];
  banks: Bank[];
  loading: boolean;
  error: string | null;
  stats: {
    totalCustomers: number;
    totalBanks: number;
    todayCustomers: number;
  };
  
  // Actions
  fetchCustomers: (search?: string, bankId?: string) => Promise<void>;
  fetchBanks: () => Promise<void>;
  fetchStats: () => Promise<void>;
  createCustomer: (customer: Customer) => Promise<any>;
  updateCustomer: (id: string, customer: Customer) => Promise<void>;
  deleteCustomer: (id: string) => Promise<void>;
  createBank: (bank: Bank) => Promise<any>;
  updateBank: (id: string, bank: Bank) => Promise<void>;
  deleteBank: (id: string) => Promise<void>;
}

export const useStore = create<StoreState>((set, get) => ({
  customers: [],
  banks: [],
  loading: false,
  error: null,
  stats: {
    totalCustomers: 0,
    totalBanks: 0,
    todayCustomers: 0,
  },

  fetchCustomers: async (search?: string, bankId?: string) => {
    set({ loading: true, error: null });
    try {
      let url = `${API_URL}/api/customers?limit=100`;
      if (search) url += `&search=${search}`;
      if (bankId) url += `&bankId=${bankId}`;
      
      const response = await axios.get(url);
      set({ customers: response.data.customers, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  fetchBanks: async () => {
    set({ loading: true, error: null });
    try {
      const response = await axios.get(`${API_URL}/api/banks`);
      set({ banks: response.data.banks, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  fetchStats: async () => {
    try {
      const response = await axios.get(`${API_URL}/api/stats`);
      set({ stats: response.data });
    } catch (error: any) {
      console.error('Failed to fetch stats:', error);
    }
  },

  createCustomer: async (customer: Customer) => {
    set({ loading: true, error: null });
    try {
      const response = await axios.post(`${API_URL}/api/customers`, customer);
      await get().fetchCustomers();
      await get().fetchStats();
      set({ loading: false });
      return response.data;
    } catch (error: any) {
      set({ error: error.response?.data?.detail || error.message, loading: false });
      throw error;
    }
  },

  updateCustomer: async (id: string, customer: Customer) => {
    set({ loading: true, error: null });
    try {
      await axios.put(`${API_URL}/api/customers/${id}`, customer);
      await get().fetchCustomers();
      set({ loading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.detail || error.message, loading: false });
      throw error;
    }
  },

  deleteCustomer: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await axios.delete(`${API_URL}/api/customers/${id}`);
      await get().fetchCustomers();
      await get().fetchStats();
      set({ loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  createBank: async (bank: Bank) => {
    set({ loading: true, error: null });
    try {
      const response = await axios.post(`${API_URL}/api/banks`, bank);
      await get().fetchBanks();
      await get().fetchStats();
      set({ loading: false });
      return response.data;
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updateBank: async (id: string, bank: Bank) => {
    set({ loading: true, error: null });
    try {
      await axios.put(`${API_URL}/api/banks/${id}`, bank);
      await get().fetchBanks();
      set({ loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  deleteBank: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await axios.delete(`${API_URL}/api/banks/${id}`);
      await get().fetchBanks();
      await get().fetchStats();
      set({ loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },
}));