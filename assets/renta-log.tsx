import { Image, ImageProps } from 'react-native';

const TAPRENT_LOGO = require('./app-logo.jpg');

const RENTALOGO = (props: Partial<ImageProps> & { width?: number; size?: number }) => {
  const { width, size: sizeProp, style, ...rest } = props || {};
  const size = width || sizeProp || 65;
  return (
    <Image
      source={TAPRENT_LOGO}
      style={[{ width: size, height: size, borderRadius: 14, resizeMode: 'contain' }, style]}
      {...rest}
    />
  );
};

export default RENTALOGO;
