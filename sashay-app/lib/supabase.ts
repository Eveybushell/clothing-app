import 'react-native-url-polyfill/auto'
import { createClient } from '@supabase/supabase-js'
import 'expo-sqlite/localStorage/install';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY!

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    storage: localStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})

export interface Customer {
  customer_id: number;
  full_name: string;
  email: string;
}

export interface Location {
  location_id: number;
  name: string;
}

export interface Tag {
  tag_id: number;
  name: string;
  customer_id: number;
}

export interface TagClothingJoin {
  tags: Pick<Tag, 'name'> | null;
}

export interface ClothingItem {
  clothing_id: number;
  name: string;
  clothing_type: string;
  locations?: Pick<Location, 'name'> | null;
  tags_clothing?: TagClothingJoin[];
}

export interface OutfitClothingJoin {
  clothing: Pick<ClothingItem, 'clothing_id' | 'name' | 'clothing_type'> | null;
}

export interface Outfit {
  outfit_id: number;
  name: string;
  outfits_clothing: OutfitClothingJoin[];
}