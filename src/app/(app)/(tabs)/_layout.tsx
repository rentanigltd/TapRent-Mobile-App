import { selectAccountType } from '@/features/auth/authSelectors';
import { isServiceProviderRole } from '@/utils/roles';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

import { Palette, Surface } from '@/constants/theme';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding =
    Platform.OS === 'ios'
      ? Math.max(insets.bottom - 4, 8)
      : Math.max(insets.bottom, 6);

  const rawAccountType = useSelector(selectAccountType);
  const isServiceProvider = isServiceProviderRole(rawAccountType);
  const hidePropertyFavourites = isServiceProvider;

  return (
    <>
      <StatusBar style="dark" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarActiveTintColor: Palette.primary.forestGreen,
          tabBarInactiveTintColor: Palette.neutrals.ash,
          tabBarStyle: {
            backgroundColor: Surface.card,
            borderTopWidth: 1,
            borderTopColor: Surface.hairline,
            height: 52 + bottomPadding,
            paddingTop: 6,
            paddingBottom: bottomPadding,
            elevation: 0,
            shadowOpacity: 0,
          },
          tabBarLabelStyle: {
            fontFamily: 'P600',
            fontSize: 11,
            lineHeight: 14,
            marginTop: 2,
          },
          tabBarItemStyle: {
            paddingVertical: 2,
          },
        }}
      >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="favourites"
        options={{
          title: 'Favourites',
          href: hidePropertyFavourites ? null : undefined,
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'heart' : 'heart-outline'} size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="message"
        options={{
          title: 'Messages',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'chatbubble' : 'chatbubble-outline'} size={22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'menu' : 'menu-outline'} size={22} color={color} />
          ),
        }}
      />
      </Tabs>
    </>
  );
}
