import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList } from 'react-native';
import { supabase } from './lib/supabase';

interface Tag {
  tag_id: number;
  name: string;
}

interface JunctionRow{
  tags: Tag;
}

interface ClothingItem {
  clothing_id: number;
  name: string; // Replace with your actual column name
  tags_clothing: JunctionRow[];
}

export default function App() {
  const [data, setData] = useState<ClothingItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchManyToManyData() {
      const { data: records, error: fetchError } = await supabase
        .from('clothing')
       .select(`
          clothing_id,
          name,
          tags_clothing (
            tags (
              tag_id,
              name
            )
          )
        `);

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setData(records as unknown as ClothingItem[]);
      }
    }

    fetchManyToManyData();
  }, []);

  return (
    <View style={styles.container}>
      {error && <Text style={{ color: 'red' }}>Error: {error}</Text>}
      <FlatList
        data={data}
        keyExtractor={(item) => item.clothing_id.toString()}
        renderItem={({ item }) => (
          <View style={styles.itemContainer}>
            <Text style={styles.itemName}>{item.name}</Text>

            <View style={styles.tagContainer}>
              {item.tags_clothing?.map((junction) => (
                <Text key={junction.tags.tag_id} style={styles.tag}>
                  #{junction.tags.name}
                </Text>
              ))}
            </View>

          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 60, paddingHorizontal: 20 },
  itemContainer: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
  itemName: { fontSize: 18, fontWeight: 'bold' },
  tagContainer: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 5 },
  tag: { 
    backgroundColor: '#e0e0e0', 
    paddingHorizontal: 8, 
    paddingVertical: 4, 
    borderRadius: 4, 
    marginRight: 5, 
    fontSize: 12, 
    color: '#333' 
  },
});