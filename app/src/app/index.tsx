import { Redirect } from 'expo-router';

// La app siempre abre en el login. En la Sesión 2 esto se sustituye por un
// guard real: si hay sesión válida se redirige a /(main), si no, a /login.
export default function Index() {
  return <Redirect href="/login" />;
}
