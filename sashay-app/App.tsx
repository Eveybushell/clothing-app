import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList } from 'react-native';
import { supabase } from './lib/supabase';

interface ItemType {
  clothing_id: number;
  name: string; // Replace with your actual column name
}

export default function App() {
  const [data, setData] = useState<ItemType[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      const { data: records, error: fetchError } = await supabase
        .from('clothing')
        .select('*');

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setData(records);
      }
    }

    fetchData();
  }, []);

  return (
    <View style={styles.container}>
      {error && <Text style={{ color: 'red' }}>Error: {error}</Text>}
      <FlatList
        data={data}
        keyExtractor={(item) => item.clothing_id.toString()}
        renderItem={({ item }) => <Text style={styles.item}>{item.name}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 50 },
  item: { padding: 10, fontSize: 18, height: 44 },
});