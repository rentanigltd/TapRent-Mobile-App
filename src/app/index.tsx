import { selectIsAuthenticated } from '@/features/auth/authSelectors';
import { Redirect } from 'expo-router';
import { useSelector } from 'react-redux';

export default function Index() {
  const isAuthenticated = useSelector(selectIsAuthenticated);

  if (isAuthenticated) {
    return <Redirect href="/(app)/(tabs)" />;
  }

  return <Redirect href="/(auth)" />;
}
