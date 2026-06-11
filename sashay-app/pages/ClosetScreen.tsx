import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, ScrollView, TouchableOpacity } from 'react-native';
import { supabase, Customer, ClothingItem, Outfit } from '../lib/supabase';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ClosetScreenProps {
  customer: Customer;
  onLogout: () => void;
}

export default function ClosetScreen({ customer, onLogout }: ClosetScreenProps) {
  const [clothing, setClothing] = useState<ClothingItem[]>([]);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // 2. Call the hook to get the precise pixel depth of the notch/status bar
  const insets = useSafeAreaInsets();

  useEffect(() => {
    fetchClosetData();
  }, []);

  const fetchClosetData = async () => {
    try {
      const clothingResponse = await supabase
        .from('clothing')
        .select(`
          clothing_id,
          name,
          clothing_type,
          locations ( name ),
          tags_clothing (
            tags ( name )
          )
        `)
        .eq('customer_id', customer.customer_id);

      const outfitsResponse = await supabase
        .from('outfits')
        .select(`
          outfit_id,
          name,
          outfits_clothing (
            clothing ( clothing_id, name, clothing_type )
          )
        `)
        .eq('customer_id', customer.customer_id);

      if (clothingResponse.error) throw clothingResponse.error;
      if (outfitsResponse.error) throw outfitsResponse.error;

      setClothing(clothingResponse.data as unknown as ClothingItem[]);
      setOutfits(outfitsResponse.data as unknown as Outfit[]);
    } catch (error: any) {
      console.error('Error fetching closet data:', error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#ff4081" />
      </View>
    );
  }

  return (
    // 3. Revert this outer wrapper to a standard View
    <View style={styles.container}>
      
      {/* 4. Apply the top inset directly to the header's paddingTop.
           We add 12px of extra padding so it doesn't flush right against the notch.
      */}
      <View style={[
        styles.header, 
        { paddingTop: insets.top + 12 }
      ]}>
        <Text style={styles.welcomeText}>Hello, {customer.full_name}</Text>
        <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* --- OUTFITS SECTION --- */}
        <Text style={styles.sectionTitle}>Your Outfits</Text>
        {outfits.length === 0 ? (
          <Text style={styles.emptyText}>No outfits put together yet.</Text>
        ) : (
          <FlatList
            data={outfits}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.outfit_id.toString()}
            renderItem={({ item }) => (
              <View style={styles.outfitCard}>
                <Text style={styles.outfitName}>{item.name}</Text>
                <Text style={styles.outfitCount}>
                  ({item.outfits_clothing?.length || 0} pieces)
                </Text>
                {item.outfits_clothing?.map((oc, index) => (
                  <Text key={index} style={styles.outfitSubItem}>
                    👗 {oc.clothing?.name}
                  </Text>
                ))}
              </View>
            )}
          />
        )}

        {/* --- CLOTHING PIECES SECTION --- */}
        <Text style={styles.sectionTitle}>Individual Pieces</Text>
        {clothing.length === 0 ? (
          <Text style={styles.emptyText}>Your wardrobe is empty.</Text>
        ) : (
          clothing.map((item) => (
            <View key={item.clothing_id} style={styles.clothingCard}>
              <View style={styles.clothingMainRow}>
                <View>
                  <Text style={styles.clothingName}>{item.name}</Text>
                  <Text style={styles.clothingType}>{item.clothing_type}</Text>
                </View>
                {item.locations && (
                  <View style={styles.locationBadge}>
                    <Text style={styles.locationText}>{item.locations.name}</Text>
                  </View>
                )}
              </View>

              {/* --- CLOTHING TAGS SECTION --- */}
              {item.tags_clothing && item.tags_clothing.length > 0 && (
                <View style={styles.tagsContainer}>
                  {item.tags_clothing.map((tc, index) => (
                    tc.tags && (
                      <View key={index} style={styles.tagBadge}>
                        <Text style={styles.tagText}>{tc.tags.name}</Text>
                      </View>
                    )
                  ))}
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9' },
  // 5. Cleaned up fixed padding here since it's handled dynamically above
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingBottom: 16, 
    borderBottomWidth: 1, 
    borderBottomColor: '#eee', 
    backgroundColor: '#fff' 
  },
  scrollContent: { padding: 20 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  welcomeText: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  logoutButton: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6, borderWidth: 1, borderColor: '#ff4081' },
  logoutText: { color: '#ff4081', fontSize: 13, fontWeight: '600' },
  sectionTitle: { fontSize: 20, fontWeight: '700', marginTop: 10, marginBottom: 12, color: '#222' },
  emptyText: { color: '#888', fontStyle: 'italic', marginBottom: 16 },
  outfitCard: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginRight: 14, width: 200, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, marginBottom: 10 },
  outfitName: { fontSize: 16, fontWeight: 'bold', color: '#ff4081' },
  outfitCount: { fontSize: 12, color: '#777', marginBottom: 8 },
  outfitSubItem: { fontSize: 13, color: '#444', marginTop: 2 },
  clothingCard: { backgroundColor: '#fff', padding: 16, borderRadius: 10, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.03, shadowRadius: 2, elevation: 1 },
  clothingMainRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  clothingName: { fontSize: 16, fontWeight: '600', color: '#333' },
  clothingType: { fontSize: 13, color: '#777', marginTop: 2 },
  locationBadge: { backgroundColor: '#e1f5fe', paddingVertical: 4, paddingHorizontal: 8, borderRadius: 6 },
  locationText: { color: '#0288d1', fontSize: 12, fontWeight: '600' },
  tagsContainer: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  tagBadge: { backgroundColor: '#f1f1f1', paddingVertical: 3, paddingHorizontal: 8, borderRadius: 4, marginRight: 6, marginBottom: 4 },
  tagText: { color: '#555', fontSize: 11, fontWeight: '500' }
});