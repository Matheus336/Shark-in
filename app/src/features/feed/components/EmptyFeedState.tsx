import { StyleSheet, Text, View } from 'react-native';

type EmptyFeedStateProps = { isSearching: boolean };

export function EmptyFeedState({ isSearching }: EmptyFeedStateProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.message}>
        {isSearching ? 'Nenhuma publicação encontrada.' : 'Ainda não há publicações.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, alignItems: 'center' },
  message: { color: '#666', textAlign: 'center' },
});
