import { useWindowDimensions } from 'react-native';

export const WIDE_BREAKPOINT = 600;
// Ancho máximo del contenido en pantallas grandes (web / tablet)
export const CONTENT_MAX_WIDTH = 720;

export function useIsWide() {
  return useWindowDimensions().width >= WIDE_BREAKPOINT;
}

// Centra el contenido y limita su ancho
export const contentWidth = { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' };
