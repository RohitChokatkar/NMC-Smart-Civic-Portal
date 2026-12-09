/**
 * NMC Civic Portal — Mobile App
 * Built with React Native & Expo SDK 58
 * Features role-aware navigation for Citizens, Field Operations Workers,
 * Department Staff, and Municipal Administrators.
 */
import { StatusBar } from 'expo-status-bar'
import { ActivityIndicator, View, Text } from 'react-native'
import { NavigationContainer } from '@react-navigation/native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter'

import { AuthProvider, useAuth } from './src/context/AuthContext'
import { colors } from './src/theme'

import LoginScreen from './src/screens/LoginScreen'
import RegisterScreen from './src/screens/RegisterScreen'
import HomeScreen from './src/screens/HomeScreen'
import RequestsScreen from './src/screens/RequestsScreen'
import RequestDetailScreen from './src/screens/RequestDetailScreen'
import ReportScreen from './src/screens/ReportScreen'
import ProfileScreen from './src/screens/ProfileScreen'
import WorkerTasksScreen from './src/screens/WorkerTasksScreen'
import StaffOverviewScreen from './src/screens/StaffOverviewScreen'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30000, retry: 1 } },
})

const Tab = createBottomTabNavigator()
const AuthStack = createNativeStackNavigator()
const HomeStack = createNativeStackNavigator()
const RequestsStack = createNativeStackNavigator()
const WorkerStack = createNativeStackNavigator()
const StaffStack = createNativeStackNavigator()

const stackHeaderOptions = {
  headerShown: true,
  title: 'Complaint Details',
  headerTintColor: colors.onPrimary,
  headerStyle: { backgroundColor: colors.primary },
  headerTitleStyle: { fontWeight: '700', fontSize: 16 },
}

function HomeStackScreen() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="HomeMain" component={HomeScreen} />
      <HomeStack.Screen
        name="RequestDetail"
        component={RequestDetailScreen}
        options={stackHeaderOptions}
      />
    </HomeStack.Navigator>
  )
}

function RequestsStackScreen() {
  return (
    <RequestsStack.Navigator screenOptions={{ headerShown: false }}>
      <RequestsStack.Screen name="RequestsMain" component={RequestsScreen} />
      <RequestsStack.Screen
        name="RequestDetail"
        component={RequestDetailScreen}
        options={stackHeaderOptions}
      />
    </RequestsStack.Navigator>
  )
}

function WorkerStackScreen() {
  return (
    <WorkerStack.Navigator screenOptions={{ headerShown: false }}>
      <WorkerStack.Screen name="WorkerMain" component={WorkerTasksScreen} />
      <WorkerStack.Screen
        name="RequestDetail"
        component={RequestDetailScreen}
        options={stackHeaderOptions}
      />
    </WorkerStack.Navigator>
  )
}

function StaffStackScreen() {
  return (
    <StaffStack.Navigator screenOptions={{ headerShown: false }}>
      <StaffStack.Screen name="StaffMain" component={StaffOverviewScreen} />
      <StaffStack.Screen
        name="RequestDetail"
        component={RequestDetailScreen}
        options={stackHeaderOptions}
      />
    </StaffStack.Navigator>
  )
}

const TAB_ICONS = {
  HomeTab: '🏠',
  TasksTab: '🛠️',
  OverviewTab: '📊',
  RequestsTab: '📋',
  ReportTab: '📢',
  ProfileTab: '👤',
}

function TabIcon({ name, focused }) {
  return (
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.45 }}>
      {TAB_ICONS[name] || '•'}
    </Text>
  )
}

function MainTabs() {
  const { isWorker, isStaff, isAdmin } = useAuth()

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surfaceContainerLowest,
          borderTopColor: colors.outlineVariant,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: colors.secondary,
        tabBarInactiveTintColor: colors.onSurfaceVariant,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
      })}
    >
      {/* Dynamic first tab based on logged-in role */}
      {isWorker ? (
        <Tab.Screen
          name="TasksTab"
          component={WorkerStackScreen}
          options={{ tabBarLabel: 'My Tasks' }}
        />
      ) : isStaff || isAdmin ? (
        <Tab.Screen
          name="OverviewTab"
          component={StaffStackScreen}
          options={{ tabBarLabel: 'Desk Overview' }}
        />
      ) : (
        <Tab.Screen
          name="HomeTab"
          component={HomeStackScreen}
          options={{ tabBarLabel: 'Home' }}
        />
      )}

      {/* Requests queue tab for all users */}
      <Tab.Screen
        name="RequestsTab"
        component={RequestsStackScreen}
        options={{ tabBarLabel: isWorker ? 'All Tickets' : isStaff || isAdmin ? 'Queue' : 'My Requests' }}
      />

      {/* Report tab for citizens, staff & admins */}
      {!isWorker && (
        <Tab.Screen
          name="ReportTab"
          component={ReportScreen}
          options={{ tabBarLabel: 'Report Issue' }}
        />
      )}

      {/* Profile tab for all users */}
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  )
}

function AuthScreens() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  )
}

function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }}>
        <ActivityIndicator size="large" color={colors.secondary} />
      </View>
    )
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainTabs /> : <AuthScreens />}
    </NavigationContainer>
  )
}

export default function App() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_600SemiBold, Inter_700Bold })

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }}>
        <ActivityIndicator size="large" color={colors.secondary} />
      </View>
    )
  }

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </AuthProvider>
    </QueryClientProvider>
  )
}
