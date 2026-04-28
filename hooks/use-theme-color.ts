/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors } from '@/constants/Theme';

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: string
) {
  // Our new theme is not strictly split into light/dark keys right now,
  // so we can fallback to a neutral color or text if light/dark props are not provided.
  return props.light || Colors.neutral.text;
}
