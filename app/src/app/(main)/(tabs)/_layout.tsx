import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/features/auth/use-auth';

export default function TabsLayout() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = Colors[scheme];
  const { esAdmin } = useAuth();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.gray,
        tabBarLabelStyle: {
          fontSize: 14,
          fontWeight: '600',
        },
        tabBarStyle: {
          height: 64,
        },
        headerStyle: {
          backgroundColor: colors.background,
        },
        headerTintColor: colors.text,
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarLabel: 'Inicio',
        }}
      />
      <Tabs.Screen
        name="buscador"
        options={{
          title: 'Buscador',
          tabBarLabel: 'Buscador',
        }}
      />
      <Tabs.Screen
        name="bitacora"
        options={{
          title: 'Bitácora',
          tabBarLabel: 'Bitácora',
        }}
      />
      {/* Tabs.Protected: para el mecánico la pestaña no existe — ni en la
          barra ni por deep-link (HU-02). El refuerzo real está en RLS. */}
      <Tabs.Protected guard={esAdmin}>
        <Tabs.Screen
          name="reportes"
          options={{
            title: 'Reportes',
            tabBarLabel: 'Reportes',
          }}
        />
      </Tabs.Protected>
    </Tabs>
  );
}
