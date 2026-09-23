import { Dimensions, PixelRatio, Platform, ScaledSize, useWindowDimensions } from 'react-native'

// Base dimensions (iPhone 11 Pro as reference)
const BASE_WIDTH = 375
const BASE_HEIGHT = 812

// Dynamic dimensions that update on rotation/split-screen
let screenDimensions: ScaledSize = { width: BASE_WIDTH, height: BASE_HEIGHT, scale: 1, fontScale: 1 }
try {
  const initial = Dimensions.get('window')
  if (initial && initial.width > 0) {
    screenDimensions = initial
  }
} catch (e) {}

// Listen to dimension changes safely
try {
  if (typeof Dimensions?.addEventListener === 'function') {
    Dimensions.addEventListener('change', ({ window }) => {
      if (window && window.width > 0) {
        screenDimensions = window
      }
    })
  }
} catch (e) {}

/**
 * Get current screen dimensions (updates on rotation)
 */
const getScreenDimensions = (): ScaledSize => {
  try {
    const current = Dimensions.get('window')
    if (current && current.width > 0) {
      return current
    }
  } catch (e) {}
  return screenDimensions
}

/**
 * Width percentage to DP
 * Converts percentage of screen width to density-independent pixels
 * @param widthPercent - Percentage of screen width (e.g., 50 for 50%)
 */
export const wp = (widthPercent: number | string): number => {
  const { width } = getScreenDimensions()
  const elemWidth = typeof widthPercent === 'number' ? widthPercent : parseFloat(widthPercent)
  return PixelRatio.roundToNearestPixel((width * elemWidth) / 100)
}

/**
 * Height percentage to DP
 * Converts percentage of screen height to density-independent pixels
 * @param heightPercent - Percentage of screen height (e.g., 10 for 10%)
 */
export const hp = (heightPercent: number | string): number => {
  const { height } = getScreenDimensions()
  const elemHeight = typeof heightPercent === 'number' ? heightPercent : parseFloat(heightPercent)
  return PixelRatio.roundToNearestPixel((height * elemHeight) / 100)
}

/**
 * Scale font size based on screen width
 * @param size - Font size on base device
 */
export const scaleFontSize = (size: number): number => {
  const { width } = getScreenDimensions()
  const scale = width / BASE_WIDTH
  const newSize = size * scale
  return Math.round(PixelRatio.roundToNearestPixel(newSize))
}

/**
 * Moderate scale - scales with a factor
 * Best for dimensions that shouldn't scale linearly
 * @param size - Size on base device
 * @param factor - Scaling factor (default 0.5)
 */
export const moderateScale = (size: number, factor = 0.5): number => {
  const { width } = getScreenDimensions()
  const scale = width / BASE_WIDTH
  return size + (scale - 1) * size * factor
}

/**
 * Alias for moderateScale (for compatibility with existing code)
 */
export const moderateSize = moderateScale

/**
 * Scale based on width
 * @param size - Size on base device
 */
export const scaleWidth = (size: number): number => {
  const { width } = getScreenDimensions()
  return (width / BASE_WIDTH) * size
}

/**
 * Alias for scaleWidth (for compatibility)
 */
export const scale = scaleWidth

/**
 * Scale based on height
 * @param size - Size on base device
 */
export const scaleHeight = (size: number): number => {
  const { height } = getScreenDimensions()
  return (height / BASE_HEIGHT) * size
}

/**
 * Alias for scaleHeight (for compatibility)
 */
export const verticalScale = scaleHeight

/**
 * Vertical scale - for heights, margins, paddings
 * @param size - Size on base device
 */
export const vs = (size: number): number => {
  const { height } = getScreenDimensions()
  return (height / BASE_HEIGHT) * size
}

/**
 * Horizontal scale - for widths, margins, paddings
 * @param size - Size on base device
 */
export const hs = (size: number): number => {
  const { width } = getScreenDimensions()
  return (width / BASE_WIDTH) * size
}

/**
 * Moderate vertical scale
 * @param size - Size on base device
 * @param factor - Scaling factor (default 0.5)
 */
export const mvs = (size: number, factor = 0.5): number => {
  return size + (vs(size) - size) * factor
}

/**
 * Get responsive font size with min and max bounds
 * @param size - Base font size
 * @param min - Minimum font size
 * @param max - Maximum font size
 */
export const responsiveFontSize = (size: number, min?: number, max?: number): number => {
  let scaled = scaleFontSize(size)
  
  if (min && scaled < min) scaled = min
  if (max && scaled > max) scaled = max
  
  return scaled
}

/**
 * Check if device is a tablet (improved logic)
 */
export const isTablet = (): boolean => {
  const { width, height } = getScreenDimensions()
  const aspectRatio = height / width
  
  // Tablets typically have aspect ratio between 1.2 and 1.6
  // and minimum dimension of 600dp
  const minDimension = Math.min(width, height)
  
  return (
    (Platform.OS === 'ios' && Platform.isPad) || // iOS specific check
    (minDimension >= 600 && aspectRatio > 1.2 && aspectRatio < 1.8) // General tablet check
  )
}

/**
 * Check if device is small (screen width < 375)
 */
export const isSmallDevice = (): boolean => {
  const { width } = getScreenDimensions()
  return width < 375
}

/**
 * Check if device is large (screen width >= 414)
 */
export const isLargeDevice = (): boolean => {
  const { width } = getScreenDimensions()
  return width >= 414
}

/**
 * Get device type
 */
export const getDeviceType = (): 'small' | 'medium' | 'large' | 'tablet' => {
  if (isTablet()) return 'tablet'
  if (isSmallDevice()) return 'small'
  if (isLargeDevice()) return 'large'
  return 'medium'
}

/**
 * Responsive spacing based on device size (dynamic)
 */
export const getSpacing = () => ({
  xs: moderateScale(4),
  sm: moderateScale(8),
  md: moderateScale(12),
  lg: moderateScale(16),
  xl: moderateScale(20),
  xxl: moderateScale(24),
  xxxl: moderateScale(32),
})

/**
 * Responsive border radius (dynamic)
 */
export const getBorderRadius = () => ({
  xs: moderateScale(2),
  sm: moderateScale(4),
  md: moderateScale(8),
  lg: moderateScale(12),
  xl: moderateScale(16),
  xxl: moderateScale(20),
  round: moderateScale(999),
})

/**
 * Static spacing (computed once, won't update on rotation)
 * Use getSpacing() if you need dynamic values
 */
export const spacing = getSpacing()

/**
 * Static border radius (computed once, won't update on rotation)
 * Use getBorderRadius() if you need dynamic values
 */
export const borderRadius = getBorderRadius()

/**
 * Platform-specific values
 */
export const platformSelect = <T>(values: { ios?: T; android?: T; default: T }): T => {
  if (Platform.OS === 'ios' && values.ios !== undefined) return values.ios
  if (Platform.OS === 'android' && values.android !== undefined) return values.android
  return values.default
}

/**
 * Get current screen width (dynamic)
 */
export const getScreenWidth = (): number => getScreenDimensions().width

/**
 * Get current screen height (dynamic)
 */
export const getScreenHeight = (): number => getScreenDimensions().height

/**
 * Get device info (dynamic)
 */
export const getDeviceInfo = () => {
  const { width, height } = getScreenDimensions()
  return {
    width,
    height,
    isSmall: isSmallDevice(),
    isLarge: isLargeDevice(),
    isTablet: isTablet(),
    type: getDeviceType(),
    pixelRatio: PixelRatio.get(),
    fontScale: PixelRatio.getFontScale(),
    orientation: width > height ? 'landscape' : 'portrait' as 'landscape' | 'portrait',
  }
}

/**
 * Hook for responsive state that re-renders on dimension changes
 */
export const useResponsive = () => {
  const { width, height } = useWindowDimensions()
  const isLandscape = width > height
  const minDimension = Math.min(width, height)
  const aspectRatio = height / width

  const tablet =
    (Platform.OS === 'ios' && Platform.isPad) ||
    (minDimension >= 600 && aspectRatio > 1.2 && aspectRatio < 1.8)

  return {
    width,
    height,
    isTablet: tablet,
    isPhone: !tablet,
    isLandscape,
  }
}

/**
 * Static exports (for backward compatibility, but won't update on rotation)
 * Prefer using getScreenWidth() and getScreenHeight() for dynamic values
 */
export const screenWidth = screenDimensions.width
export const screenHeight = screenDimensions.height

export default {
  wp,
  hp,
  scaleFontSize,
  moderateScale,
  moderateSize,
  scaleWidth,
  scale,
  scaleHeight,
  verticalScale,
  vs,
  hs,
  mvs,
  responsiveFontSize,
  isTablet,
  isSmallDevice,
  isLargeDevice,
  getDeviceType,
  spacing,
  borderRadius,
  getSpacing,
  getBorderRadius,
  platformSelect,
  getScreenWidth,
  getScreenHeight,
  getDeviceInfo,
  screenWidth,
  screenHeight,
  useResponsive,
}
