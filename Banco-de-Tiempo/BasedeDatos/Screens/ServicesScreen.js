import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { COLORS } from './theme';
import { SelectServiceScreen } from './SelectServiceScreen';
import { ProvideServiceScreen } from './ProvideServiceScreen';

export function ServicesScreen() {
  const { mode } = useLocalSearchParams();
  const selectedMode = mode === 'ofrecer' ? 'ofrecer' : 'explorar';

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Servicios</Text>
      </View>

      <View style={styles.modeSelector}>
        {[
          { key: 'explorar', label: 'Solicitar' },
          { key: 'ofrecer', label: 'Brindar' },
        ].map((item) => (
          <TouchableOpacity
            key={item.key}
            accessibilityRole="button"
            accessibilityState={{ selected: selectedMode === item.key }}
            style={[styles.modeButton, selectedMode === item.key && styles.modeButtonSelected]}
            onPress={() => router.setParams({ mode: item.key })}
          >
            <Text
              style={[
                styles.modeButtonText,
                selectedMode === item.key && styles.modeButtonTextSelected,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {selectedMode === 'explorar' ? (
        <SelectServiceScreen embedded />
      ) : (
        <ProvideServiceScreen embedded />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  header: { backgroundColor: COLORS.navy, paddingVertical: 18, alignItems: 'center' },
  headerTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  modeSelector: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.navy,
    borderRadius: 8,
  },
  modeButtonSelected: { backgroundColor: COLORS.navy },
  modeButtonText: { color: COLORS.navy, fontSize: 12, fontWeight: '700' },
  modeButtonTextSelected: { color: COLORS.white },
});
