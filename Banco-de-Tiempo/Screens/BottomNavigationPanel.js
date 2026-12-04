import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { COLORS } from './theme';

const USER_ITEMS = [
  { label: 'Inicio', icon: '⌂', screens: ['Home'] },
  {
    label: 'Servicios',
    icon: '▦',
    screens: ['SelectService', 'ProvideService', 'RequestService', 'UploadService', 'TeachService', 'PayService', 'RateService', 'CashOutService'],
  },
  { label: 'Favoritos', icon: '♡', screens: ['Favorites'] },
  { label: 'Historial', icon: '◷', screens: ['History', 'Credits'] },
  { label: 'Perfil', icon: '●', screens: ['Profile'] },
];

const ADMIN_ITEMS = [
  { label: 'Panel', icon: '⌂', screens: ['AdminDashboard'] },
  { label: 'Reportes', icon: '▤', screens: ['AdminReports'] },
  { label: 'Usuarios', icon: '●', screens: ['AdminUsers', 'AdminEditUser'] },
  { label: 'Intercambios', icon: '⇄', screens: ['AdminInterchanges'] },
  { label: 'Categorías', icon: '▦', screens: ['AdminCategories'] },
];

export const BottomNavigationPanel = ({ screen }) => {
  const isAdmin = screen.startsWith('Admin');
  const items = isAdmin ? ADMIN_ITEMS : USER_ITEMS;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.panel}>
        {items.map((item) => {
          const isActive = item.screens.includes(screen);
          return (
            <View
              key={item.label}
              style={[styles.item, isActive && styles.activeItem]}
              accessibilityLabel={`${item.label}${isActive ? ', sección actual' : ''}`}
            >
              <Text style={[styles.icon, isActive && styles.activeText]}>{item.icon}</Text>
              <Text style={[styles.label, isActive && styles.activeText]} numberOfLines={1}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { backgroundColor: COLORS.white },
  panel: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    minHeight: 62,
    paddingHorizontal: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  item: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    marginHorizontal: 2,
  },
  activeItem: { backgroundColor: COLORS.cardBg },
  icon: { color: COLORS.textMuted, fontSize: 17, lineHeight: 21 },
  label: { color: COLORS.textMuted, fontSize: 10, fontWeight: '600', marginTop: 2 },
  activeText: { color: COLORS.navy, fontWeight: '800' },
});
