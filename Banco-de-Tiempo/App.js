// App.js
import React, { useState } from 'react';
import { StyleSheet, Text, View, Button, ScrollView } from 'react-native';
import { LoginScreen, RegisterScreen } from './Screens/AuthScreen';
import { HomeScreen } from './Screens/HomeScreen';
import { ProvideServiceScreen } from './Screens/ProvideServiceScreen';
import { RequestServiceScreen } from './Screens/RequestServiceScreen';
import { SelectServiceScreen } from './Screens/SelectServiceScreen';
import { AdminReportsScreen } from './Screens/AdminScreen';
import { AdminCategoriesScreen } from './Screens/AdminCategoriesScreen';
import { AdminDashboardScreen } from './Screens/AdminDashboardScreen';
import { AdminEditUserScreen } from './Screens/AdminEditUserScreen';
import { AdminInterchangesScreen } from './Screens/AdminInterchanges';
import { AdminUsersScreen } from './Screens/AdminUsersScreen';
import { CashOutServiceScreen } from './Screens/CashOutServiceScreen';
import { CreditsScreen } from './Screens/CreditsScreen';
import { HistoryScreen } from './Screens/HistoryScreen';
import { PayServiceScreen } from './Screens/PayServiceScreen';
import { RateServiceScreen } from './Screens/RateServiceScreen';
import { TeachServiceScreen } from './Screens/TeachServiceScreen';
import { UploadServiceScreen } from './Screens/UploadServiceScreen';
import { COLORS } from './Screens/theme';
import { FavoritesScreen } from './Screens/FavoritesScreen';
import { ProfileScreen } from './Screens/ProfileScreen';
import { BottomNavigationPanel } from './Screens/BottomNavigationPanel';


// Flujo principal de la App
export default function App() {
    const[screen, setScreen] = useState('Welcome');
    const profile = {
      name: 'Ana López',
      email: 'ana@correo.com',
      phone: '442 123 4567',
      bio: 'Me gusta compartir lo que sé y aprender de otras personas.',
      skills: ['Guitarra', 'Inglés'],
    };
    const receivedRatings = [
      { id: 1, reviewer: 'Carlos P.', service: 'Clases de guitarra', stars: 5, date: '12 oct', comment: 'Explica con mucha paciencia y hace la clase muy amena.' },
      { id: 2, reviewer: 'Mariana L.', service: 'Inglés conversacional', stars: 4, date: '4 oct', comment: 'Muy buena experiencia, aprendí bastante.' },
    ];
    const averageRating = receivedRatings.length
      ? (receivedRatings.reduce((total, item) => total + item.stars, 0) / receivedRatings.length).toFixed(1)
      : '—';
    const [favoriteServiceIds, setFavoriteServiceIds] = useState([3]);

    const toggleFavorite = (serviceId) => {
      setFavoriteServiceIds((currentIds) => (
        currentIds.includes(serviceId)
          ? currentIds.filter((id) => id !== serviceId)
          : [...currentIds, serviceId]
      ));
    };

    const withNavigationPanel = (content) => (
      <View style={styles.appContainer}>
        <View style={styles.screenContent}>{content}</View>
        <BottomNavigationPanel screen={screen} />
      </View>
    );


    switch(screen) {
      case 'Welcome': 
        return (<ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.titulo}>Banco de Tiempo y Talento</Text>
          <Text style={styles.seccion}>Cuenta y servicios</Text>
          <View style={styles.boton}><Button title="Login" onPress={() => setScreen('Login')} /></View>
          <View style={styles.boton}><Button title="Crear cuenta" onPress={() => setScreen('Register')} /></View>
          <View style={styles.boton}><Button title="Usuarios" onPress={() => setScreen('Home')} /></View>
          <View style={styles.boton}><Button title="Seleccionar Servicio" onPress={() => setScreen('SelectService')} /></View>
          <View style={styles.boton}><Button title="Pedir Servicio" onPress={() => setScreen('RequestService')} /></View>
          <View style={styles.boton}><Button title="Pagar Servicio" onPress={() => setScreen('PayService')} /></View>
          <View style={styles.boton}><Button title="Calificar Servicio" onPress={() => setScreen('RateService')} /></View>
          <View style={styles.boton}><Button title="Brindar Servicio" onPress={() => setScreen('ProvideService')} /></View>
          <View style={styles.boton}><Button title="Enseñar Servicio" onPress={() => setScreen('TeachService')} /></View>
          <View style={styles.boton}><Button title="Subir Servicio" onPress={() => setScreen('UploadService')} /></View>
          <View style={styles.boton}><Button title="Cobrar Servicio" onPress={() => setScreen('CashOutService')} /></View>
          <View style={styles.boton}><Button title="Créditos" onPress={() => setScreen('Credits')} /></View>
          <View style={styles.boton}><Button title="Historial" onPress={() => setScreen('History')} /></View>
          <View style={styles.boton}><Button title="Favoritos" onPress={() => setScreen('Favorites')} /></View>
          <View style={styles.boton}><Button title="Mi perfil y habilidades" onPress={() => setScreen('Profile')} /></View>

          <Text style={styles.seccion}>Administración</Text>
          <View style={styles.boton}><Button title="Panel de administración" onPress={() => setScreen('AdminDashboard')} /></View>
          <View style={styles.boton}><Button title="Reportes" onPress={() => setScreen('AdminReports')} /></View>
          <View style={styles.boton}><Button title="Categorías" onPress={() => setScreen('AdminCategories')} /></View>
          <View style={styles.boton}><Button title="Administrar usuarios" onPress={() => setScreen('AdminUsers')} /></View>
          <View style={styles.boton}><Button title="Editar usuario" onPress={() => setScreen('AdminEditUser')} /></View>
          <View style={styles.boton}><Button title="Intercambios" onPress={() => setScreen('AdminInterchanges')} /></View>

        </ScrollView>

      );
      case 'Login':
        return <LoginScreen setScreen={setScreen} />;
      case 'Register':
        return <RegisterScreen setScreen={setScreen} />;
      case 'Home':
        return withNavigationPanel(
          <HomeScreen setScreen={setScreen} profile={profile} reputation={averageRating} />
        );
      case 'ProvideService':
        return withNavigationPanel(<ProvideServiceScreen setScreen={setScreen} />);
      case 'RequestService':
        return withNavigationPanel(<RequestServiceScreen setScreen={setScreen} />);
      case 'SelectService':
        return withNavigationPanel(
          <SelectServiceScreen
            setScreen={setScreen}
            favoritedServiceIds={favoriteServiceIds}
            onToggleFavorite={toggleFavorite}
          />
        );
      case 'AdminReports':
        return withNavigationPanel(<AdminReportsScreen />);
      case 'AdminCategories':
        return withNavigationPanel(<AdminCategoriesScreen setScreen={setScreen} />);
      case 'AdminDashboard':
        return withNavigationPanel(<AdminDashboardScreen setScreen={setScreen} />);
      case 'AdminEditUser':
        return withNavigationPanel(<AdminEditUserScreen setScreen={setScreen} />);
      case 'AdminInterchanges':
        return withNavigationPanel(<AdminInterchangesScreen setScreen={setScreen} />);
      case 'AdminUsers':
        return withNavigationPanel(<AdminUsersScreen setScreen={setScreen} />);
      case 'CashOutService':
        return withNavigationPanel(<CashOutServiceScreen setScreen={setScreen} />);
      case 'Credits':
        return withNavigationPanel(<CreditsScreen setScreen={setScreen} />);
      case 'History':
        return withNavigationPanel(<HistoryScreen setScreen={setScreen} />);
      case 'PayService':
        return withNavigationPanel(<PayServiceScreen setScreen={setScreen} />);
      case 'RateService':
        return withNavigationPanel(<RateServiceScreen setScreen={setScreen} />);
      case 'TeachService':
        return withNavigationPanel(<TeachServiceScreen setScreen={setScreen} />);
      case 'UploadService':
        return withNavigationPanel(<UploadServiceScreen setScreen={setScreen} />);
      case 'Favorites':
        return withNavigationPanel(
          <FavoritesScreen
            favoritedServiceIds={favoriteServiceIds}
          />
        );
      case 'Profile':
        return withNavigationPanel(
          <ProfileScreen profile={profile} receivedRatings={receivedRatings} />
        );
      default:
        return <LoginScreen setScreen={setScreen} />;
    }

}


const styles = StyleSheet.create({
  appContainer: { flex: 1, backgroundColor: COLORS.white },
  screenContent: { flex: 1 },
    container: {
    flexGrow: 1,
    backgroundColor: '#fff',
    flexDirection: 'column',
    alignItems: 'stretch',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  titulo: {
    fontSize: 30,
    fontWeight: 'bold',
    padding: 30,
    textAlign: 'center',
  },
  seccion: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  boton: {
    marginBottom: 8,
  }

});