import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { User } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Coupon {
  id: string;
  code: string;
  discountPercent: number;
}

interface AuthState {
  user: User | null;
  profile: any | null;
  yelaunPay: number;
  points: number;
  coupons: Coupon[];
  loading: boolean;
  setUser: (user: User | null) => void;
  setProfile: (profile: any | null) => void;
  setLoading: (loading: boolean) => void;
  fetchProfile: (userId: string) => Promise<void>;
  updateBalanceAndPoints: (newBalance: number, newPoints: number) => Promise<void>;
  topUpYelaunPay: (amount: number) => Promise<void>;
  exchangePointsForCoupon: (pointsRequired: number, discountPercent: number) => Promise<void>;
  removeCoupon: (couponId: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  profile: null,
  yelaunPay: 150000,
  points: 0,
  coupons: [],
  loading: true,
  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setLoading: (loading) => set({ loading }),
  fetchProfile: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      // Retrieve local storage fallback in case database columns do not exist or are null
      const storedPay = await AsyncStorage.getItem(`yelaun_pay_${userId}`);
      const storedPoints = await AsyncStorage.getItem(`points_${userId}`);
      const storedCoupons = await AsyncStorage.getItem(`coupons_${userId}`);
      
      const finalCoupons = storedCoupons !== null ? JSON.parse(storedCoupons) : [];
      
      if (!error && data) {
        const dbPay = data.yelaun_pay !== undefined && data.yelaun_pay !== null ? Number(data.yelaun_pay) : null;
        const dbPoints = data.points !== undefined && data.points !== null ? Number(data.points) : null;
        
        const finalPay = dbPay !== null ? dbPay : (storedPay !== null ? Number(storedPay) : 150000);
        const finalPoints = dbPoints !== null ? dbPoints : (storedPoints !== null ? Number(storedPoints) : 0);
        
        // Save to local storage for consistency
        await AsyncStorage.setItem(`yelaun_pay_${userId}`, finalPay.toString());
        await AsyncStorage.setItem(`points_${userId}`, finalPoints.toString());

        set({ 
          profile: data,
          yelaunPay: finalPay,
          points: finalPoints,
          coupons: finalCoupons
        });
      } else {
        set({
          yelaunPay: storedPay !== null ? Number(storedPay) : 150000,
          points: storedPoints !== null ? Number(storedPoints) : 0,
          coupons: finalCoupons
        });
      }
    } catch (e) {
      console.error('Error fetching profile from Supabase:', e);
      // Fallback if profiles fetch fails entirely
      const storedPay = await AsyncStorage.getItem(`yelaun_pay_${userId}`);
      const storedPoints = await AsyncStorage.getItem(`points_${userId}`);
      const storedCoupons = await AsyncStorage.getItem(`coupons_${userId}`);
      set({
        yelaunPay: storedPay !== null ? Number(storedPay) : 150000,
        points: storedPoints !== null ? Number(storedPoints) : 0,
        coupons: storedCoupons !== null ? JSON.parse(storedCoupons) : []
      });
    } finally {
      set({ loading: false });
    }
  },
  updateBalanceAndPoints: async (newBalance: number, newPoints: number) => {
    const user = get().user;
    if (!user) return;

    // Update state first (optimistic update)
    set({ yelaunPay: newBalance, points: newPoints });

    // Save to AsyncStorage
    await AsyncStorage.setItem(`yelaun_pay_${user.id}`, newBalance.toString());
    await AsyncStorage.setItem(`points_${user.id}`, newPoints.toString());

    // Try to update database
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          yelaun_pay: newBalance,
          points: newPoints
        })
        .eq('id', user.id);
      
      if (error) {
        console.log('Database profiles update failed, using local fallback:', error.message);
      }
    } catch (e) {
      console.log('Database profiles update error, using local fallback:', e);
    }
  },
  topUpYelaunPay: async (amount: number) => {
    const currentPay = get().yelaunPay;
    const currentPoints = get().points;
    await get().updateBalanceAndPoints(currentPay + amount, currentPoints);
  },
  exchangePointsForCoupon: async (pointsRequired: number, discountPercent: number) => {
    const user = get().user;
    const currentPoints = get().points;
    if (!user) return;

    if (currentPoints < pointsRequired) {
      throw new Error('Poin tidak mencukupi untuk melakukan penukaran.');
    }

    const newPoints = currentPoints - pointsRequired;
    const code = `YLN${discountPercent}VCH_${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const newCoupon = {
      id: Math.random().toString(36).substring(2, 11),
      code,
      discountPercent
    };

    const updatedCoupons = [...get().coupons, newCoupon];

    // Update locally
    set({ points: newPoints, coupons: updatedCoupons });
    await AsyncStorage.setItem(`points_${user.id}`, newPoints.toString());
    await AsyncStorage.setItem(`coupons_${user.id}`, JSON.stringify(updatedCoupons));

    // Try database sync
    try {
      await supabase
        .from('profiles')
        .update({ points: newPoints })
        .eq('id', user.id);
    } catch (e) {
      console.log('DB sync for points exchange failed, using local:', e);
    }
  },
  removeCoupon: async (couponId: string) => {
    const user = get().user;
    if (!user) return;

    const updatedCoupons = get().coupons.filter(c => c.id !== couponId);
    set({ coupons: updatedCoupons });
    await AsyncStorage.setItem(`coupons_${user.id}`, JSON.stringify(updatedCoupons));
  },
  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null, profile: null, yelaunPay: 150000, points: 0, coupons: [] });
  },
}));
