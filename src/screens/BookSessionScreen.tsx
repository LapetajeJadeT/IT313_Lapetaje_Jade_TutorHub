import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export function BookSessionScreen() {
  return (
    <View style={styles.container}>
      <Text>Book Session</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});